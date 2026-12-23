"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { AlertTriangle, Heart, Activity, TrendingUp, TrendingDown } from "lucide-react"
import { useLanguage } from "@/components/language-provider"

interface HealthRiskData {
  age: number
  bmi: number
  bp_systolic: number
  bp_diastolic: number
  cholesterol: number
  smoking: boolean
  diabetes: boolean
  family_history: string[]
  current_medications: string[]
}

interface RiskAssessment {
  total_risk_score: number
  risk_level: string
  risk_factors: {
    age_risk: number
    bmi_risk: number
    blood_pressure_risk: number
    cholesterol_risk: number
    lifestyle_risk: number
    family_history_risk: number
  }
  recommendations: string[]
}

export function HealthRiskCalculator() {
  const { t } = useLanguage()
  const [formData, setFormData] = useState<HealthRiskData>({
    age: 30,
    bmi: 25,
    bp_systolic: 120,
    bp_diastolic: 80,
    cholesterol: 200,
    smoking: false,
    diabetes: false,
    family_history: [],
    current_medications: [],
  })

  const [assessment, setAssessment] = useState<RiskAssessment | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [medicationInput, setMedicationInput] = useState("")

  const handleInputChange = <K extends keyof HealthRiskData>(field: K, value: HealthRiskData[K]) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleFamilyHistoryChange = (condition: string, checked: boolean) => {
    setFormData((prev) => ({
      ...prev,
      family_history: checked
        ? [...prev.family_history, condition]
        : prev.family_history.filter((c) => c !== condition),
    }))
  }

  const addMedication = () => {
    if (medicationInput.trim()) {
      setFormData((prev) => ({
        ...prev,
        current_medications: [...prev.current_medications, medicationInput.trim()],
      }))
      setMedicationInput("")
    }
  }

  const removeMedication = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      current_medications: prev.current_medications.filter((_, i) => i !== index),
    }))
  }

  const calculateRisk = async () => {
    setIsLoading(true)
    try {
      const response = await fetch("/api/health-risk-assessment/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      })

      if (!response.ok) {
        throw new Error("Failed to calculate risk")
      }

      const data = await response.json()
      setAssessment(data.assessment.risk_assessment)
    } catch (error) {
      console.error("Error calculating risk:", error)
      // Deterministic educational wellness heuristic (not clinically validated)
      const safeAge = Number.isFinite(formData.age) ? formData.age : 30
      const safeBmi = Number.isFinite(formData.bmi) ? formData.bmi : 25
      const safeSystolic = Number.isFinite(formData.bp_systolic) ? formData.bp_systolic : 120
      const safeDiastolic = Number.isFinite(formData.bp_diastolic) ? formData.bp_diastolic : 80
      const safeCholesterol = Number.isFinite(formData.cholesterol) ? formData.cholesterol : 200

      const age_risk = safeAge > 20 ? Math.min(((safeAge - 20) / 60) * 100, 100) : 0
      const bmi_risk = safeBmi > 30 ? 40 : safeBmi > 25 ? 20 : 0
      const blood_pressure_risk =
        safeSystolic > 140 || safeDiastolic > 90
          ? 50
          : safeSystolic > 130 || safeDiastolic > 85
            ? 25
            : 0
      const cholesterol_risk =
        safeCholesterol > 200 ? Math.max(((safeCholesterol - 200) / 100) * 30, 0) : 0
      const lifestyle_risk = (formData.smoking ? 30 : 0) + (formData.diabetes ? 25 : 0)
      const family_history_risk = formData.family_history.length * 10

      const total_risk_score = Math.min(
        Math.round(
          (age_risk * 0.2 +
            bmi_risk * 0.15 +
            blood_pressure_risk * 0.25 +
            cholesterol_risk * 0.15 +
            lifestyle_risk * 0.15 +
            family_history_risk * 0.1) *
            100,
        ) / 100,
        100,
      )

      const risk_level =
        total_risk_score > 70
          ? "Elevated (Educational Estimate)"
          : total_risk_score > 50
            ? "Above Average (Educational Estimate)"
            : total_risk_score > 30
              ? "Moderate (Educational Estimate)"
              : "Lower (Educational Estimate)"

      const deterministicEstimate: RiskAssessment = {
        total_risk_score,
        risk_level,
        risk_factors: {
          age_risk: Math.round(age_risk * 100) / 100,
          bmi_risk,
          blood_pressure_risk,
          cholesterol_risk: Math.round(cholesterol_risk * 100) / 100,
          lifestyle_risk,
          family_history_risk,
        },
        recommendations: [
          "Discuss your blood pressure, cholesterol, and blood sugar numbers with a qualified clinician",
          "Maintain regular physical activity and a balanced diet",
          "Avoid tobacco and monitor blood pressure periodically",
          "Seek professional medical screening for validated cardiovascular or metabolic risk assessment",
        ],
      }
      setAssessment(deterministicEstimate)
    } finally {
      setIsLoading(false)
    }
  }

  const getRiskColor = (level: string) => {
    switch (level.toLowerCase()) {
      case "low":
        return "text-[#0f766e] bg-[#f0fdfa]"
      case "moderate":
        return "text-[#92400e] bg-[#fffbeb]"
      case "high":
        return "text-[#0369a1] bg-[#f0f9ff]"
      case "very high":
        return "text-white bg-[#be123c]"
      default:
        return "text-[#777b86] bg-[#f2f2f3]"
    }
  }

  return (
    <div className="max-w-4xl mx-auto p-4 space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Heart className="h-6 w-6 text-[#17191c]" />
            {t.components.healthRisk.title || "Educational Wellness Estimate"}
          </CardTitle>
          <p className="text-[#777b86]">
            {t.components.healthRisk.subtitle || "Informational lifestyle risk overview — not clinically validated."}{" "}
            ({t.components.healthRisk.disclaimer})
          </p>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Basic Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="age" className="text-[#17191c]">Age</Label>
              <Input
                id="age"
                type="number"
                value={formData.age}
                onChange={(e) => handleInputChange("age", Number.parseInt(e.target.value))}
                min="18"
                max="100"
              />
            </div>
            <div>
              <Label htmlFor="bmi" className="text-[#17191c]">BMI (Body Mass Index)</Label>
              <Input
                id="bmi"
                type="number"
                step="0.1"
                value={formData.bmi}
                onChange={(e) => handleInputChange("bmi", Number.parseFloat(e.target.value))}
                min="15"
                max="50"
              />
            </div>
          </div>

          {/* Blood Pressure */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="bp_systolic" className="text-[#17191c]">Systolic Blood Pressure (mmHg)</Label>
              <Input
                id="bp_systolic"
                type="number"
                value={formData.bp_systolic}
                onChange={(e) => handleInputChange("bp_systolic", Number.parseInt(e.target.value))}
                min="80"
                max="200"
              />
            </div>
            <div>
              <Label htmlFor="bp_diastolic" className="text-[#17191c]">Diastolic Blood Pressure (mmHg)</Label>
              <Input
                id="bp_diastolic"
                type="number"
                value={formData.bp_diastolic}
                onChange={(e) => handleInputChange("bp_diastolic", Number.parseInt(e.target.value))}
                min="50"
                max="120"
              />
            </div>
          </div>

          {/* Cholesterol */}
          <div>
            <Label htmlFor="cholesterol" className="text-[#17191c]">Total Cholesterol (mg/dL)</Label>
            <Input
              id="cholesterol"
              type="number"
              value={formData.cholesterol}
              onChange={(e) => handleInputChange("cholesterol", Number.parseInt(e.target.value))}
              min="100"
              max="400"
            />
          </div>

          {/* Lifestyle Factors */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Lifestyle Factors</h3>
            <div className="flex items-center space-x-2">
              <Checkbox
                id="smoking"
                checked={formData.smoking}
                onCheckedChange={(checked) => handleInputChange("smoking", checked === true)}
              />
              <Label htmlFor="smoking" className="text-[#17191c]">Current smoker</Label>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox
                id="diabetes"
                checked={formData.diabetes}
                onCheckedChange={(checked) => handleInputChange("diabetes", checked === true)}
              />
              <Label htmlFor="diabetes" className="text-[#17191c]">Diagnosed with diabetes</Label>
            </div>
          </div>

          {/* Family History */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Family History</h3>
            <div className="grid grid-cols-2 gap-2">
              {["heart_disease", "diabetes", "stroke", "cancer", "hypertension"].map((condition) => (
                <div key={condition} className="flex items-center space-x-2">
                  <Checkbox
                    id={condition}
                    checked={formData.family_history.includes(condition)}
                    onCheckedChange={(checked) => handleFamilyHistoryChange(condition, checked as boolean)}
                  />
                  <Label htmlFor={condition} className="capitalize text-[#17191c]">
                    {condition.replace("_", " ")}
                  </Label>
                </div>
              ))}
            </div>
          </div>

          {/* Current Medications */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Current Medications</h3>
            <div className="flex gap-2">
              <Input
                placeholder="Enter medication name"
                value={medicationInput}
                onChange={(e) => setMedicationInput(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && addMedication()}
              />
              <Button onClick={addMedication} variant="outline">
                Add
              </Button>
            </div>
            <div className="flex flex-wrap gap-2">
              {formData.current_medications.map((med, index) => (
                <Badge
                  key={index}
                  variant="secondary"
                  className="cursor-pointer"
                  onClick={() => removeMedication(index)}
                >
                  {med} ×
                </Badge>
              ))}
            </div>
          </div>

          <Button onClick={calculateRisk} disabled={isLoading} className="w-full">
            {isLoading ? "Calculating Estimate..." : "View Educational Wellness Estimate"}
          </Button>
        </CardContent>
      </Card>

      {/* Wellness Estimate Results */}
      {assessment && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-[#17191c]">
              <Activity className="h-6 w-6 text-[#17191c]" />
              Educational Wellness Estimate (Unvalidated)
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="p-4 rounded-2xl border border-[#ececec] bg-[#fafafb] text-xs text-[#777b86] leading-relaxed">
              <strong className="text-[#17191c]">Important Limitations:</strong> This output is an illustrative
              educational wellness heuristic, <strong>not</strong> a clinically validated medical risk model (such as
              ASCVD, Framingham, or QRISK). It cannot diagnose, predict, or rule out any disease. Please consult a
              qualified healthcare professional for formal clinical screening.
            </div>

            {/* Illustrative Wellness Index */}
            <div className="text-center space-y-4">
              <div className="text-xs uppercase tracking-wider text-[#777b86]">
                Educational Wellness Index (0–100 scale, unvalidated)
              </div>
              <div className="text-4xl font-medium text-[#17191c]">
                {assessment.total_risk_score.toFixed(1)} / 100
              </div>
              <Badge className={`text-sm px-4 py-2 ${getRiskColor(assessment.risk_level)}`}>
                {assessment.risk_level}
              </Badge>
              <Progress value={assessment.total_risk_score} className="w-full h-3 bg-[#f2f2f3] [&>div]:bg-[#17191c]" />
            </div>

            <Separator />

            {/* Heuristic Factor Breakdown */}
            <div>
              <h3 className="text-lg font-semibold mb-4">Illustrative Factor Contributions</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {Object.entries(assessment.risk_factors).map(([factor, score]) => (
                  <div key={factor} className="flex items-center justify-between p-3 bg-[#fafafb] rounded-2xl">
                    <span className="capitalize font-medium text-[#17191c]">{factor.replace(/_/g, " ")}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-[#17191c]">{score.toFixed(1)} pts</span>
                      {score > 30 ? (
                        <TrendingUp className="h-4 w-4 text-[#17191c]" />
                      ) : (
                        <TrendingDown className="h-4 w-4 text-[#777b86]" />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <Separator />

            {/* Recommendations */}
            <div>
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2 text-[#17191c]">
                <AlertTriangle className="h-5 w-5 text-[#17191c]" />
                Personalized Recommendations
              </h3>
              <ul className="space-y-2">
                {assessment.recommendations.map((rec, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <span className="text-[#17191c] mt-1">•</span>
                    <span className="text-[#17191c]">{rec}</span>
                  </li>
                ))}
              </ul>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
