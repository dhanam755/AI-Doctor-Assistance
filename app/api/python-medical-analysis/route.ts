import { type NextRequest, NextResponse } from "next/server"
import { spawn } from "child_process"
import path from "path"
import {
  checkRateLimit,
  getClientIdentifier,
  readJsonBodyWithLimit,
  redactSensitiveText,
  validatePythonMedicalPayload,
} from "@/lib/api-security"

export async function POST(request: NextRequest) {
  try {
    const rate = checkRateLimit(`python-medical:${getClientIdentifier(request)}`, {
      limit: 20,
      windowMs: 60_000,
    })
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Too many requests. Please try again shortly." },
        { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } },
      )
    }

    const parsedBody = await readJsonBodyWithLimit(request, 16 * 1024)
    if (!parsedBody.ok) {
      return NextResponse.json({ error: parsedBody.error }, { status: parsedBody.status })
    }

    const validated = validatePythonMedicalPayload(parsedBody.data)

    if (!validated.ok) {
      return NextResponse.json({ error: validated.error }, { status: 400 })
    }

    const { symptoms, patientContext } = validated.data

    const pythonScript = path.join(process.cwd(), "scripts", "medical-ai-service.py")

    return await new Promise<NextResponse>((resolve) => {
      const command = process.platform === "win32" ? "python" : "python3"
      const python = spawn(command, [pythonScript])

      let dataString = ""
      let errorString = ""
      let settled = false

      const finish = (response: NextResponse) => {
        if (settled) return
        settled = true
        clearTimeout(timeoutId)
        resolve(response)
      }

      const timeoutId = setTimeout(() => {
        python.kill()
        finish(NextResponse.json({ error: "Python medical analysis timed out" }, { status: 504 }))
      }, 8000)

      python.on("error", (err) => {
        console.error("Python spawn error:", redactSensitiveText(err.message, 240))
        finish(NextResponse.json({ error: "Python medical analysis service unavailable" }, { status: 503 }))
      })

      python.stdin.on("error", () => {
        // Ignore broken pipe if child exited early
      })

      python.stdin.write(JSON.stringify({ symptoms, patientContext }))
      python.stdin.end()

      python.stdout.on("data", (data) => {
        dataString += data.toString()
      })

      python.stderr.on("data", (data) => {
        errorString += data.toString()
      })

      python.on("close", (code) => {
        if (code !== 0) {
          console.error("Python script error:", redactSensitiveText(errorString, 300))
          finish(NextResponse.json({ error: "Failed to analyze symptoms" }, { status: 500 }))
          return
        }

        try {
          const analysis = JSON.parse(dataString)
          finish(NextResponse.json({ analysis }))
        } catch (parseError) {
          console.error(
            "Failed to parse Python output:",
            redactSensitiveText(parseError instanceof Error ? parseError.message : "Invalid JSON", 200),
          )
          finish(NextResponse.json({ error: "Failed to process analysis" }, { status: 500 }))
        }
      })
    })
  } catch (error) {
    console.error(
      "Error in Python medical analysis:",
      redactSensitiveText(error instanceof Error ? error.message : "Unknown error", 200),
    )
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
