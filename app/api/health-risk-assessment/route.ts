import { type NextRequest, NextResponse } from "next/server"
import { spawn } from "child_process"
import path from "path"
import {
  checkRateLimit,
  getClientIdentifier,
  readJsonBodyWithLimit,
  redactSensitiveText,
  validateHealthRiskPayload,
} from "@/lib/api-security"

export async function POST(request: NextRequest) {
  try {
    const rate = checkRateLimit(`health-risk:${getClientIdentifier(request)}`, {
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

    const validated = validateHealthRiskPayload(parsedBody.data)

    if (!validated.ok) {
      return NextResponse.json({ error: validated.error }, { status: 400 })
    }

    const patientData = validated.data

    const pythonScript = path.join(process.cwd(), "scripts", "medical-data-processor.py")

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
        finish(NextResponse.json({ error: "Health risk processor timed out" }, { status: 504 }))
      }, 8000)

      python.on("error", (err) => {
        console.error("Python spawn error:", redactSensitiveText(err.message, 240))
        finish(NextResponse.json({ error: "Python assessment service unavailable" }, { status: 503 }))
      })

      python.stdin.on("error", () => {
        // Ignore broken pipe if child exited early
      })

      python.stdin.write(JSON.stringify(patientData))
      python.stdin.end()

      python.stdout.on("data", (data) => {
        dataString += data.toString()
      })

      python.stderr.on("data", (data) => {
        errorString += data.toString()
      })

      python.on("close", (code) => {
        if (code !== 0) {
          console.error("Python health assessment error:", redactSensitiveText(errorString, 300))
          finish(NextResponse.json({ error: "Failed to assess health risk" }, { status: 500 }))
          return
        }

        try {
          const assessment = JSON.parse(dataString)
          finish(NextResponse.json({ assessment }))
        } catch (parseError) {
          console.error(
            "Failed to parse Python output:",
            redactSensitiveText(parseError instanceof Error ? parseError.message : "Invalid JSON", 200),
          )
          finish(NextResponse.json({ error: "Failed to process assessment" }, { status: 500 }))
        }
      })
    })
  } catch (error) {
    console.error(
      "Error in health risk assessment:",
      redactSensitiveText(error instanceof Error ? error.message : "Unknown error", 200),
    )
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
