# User Guide – AI Doctor Assistance

## Getting Started
No account or login is required. Open the web application and navigate using the top bar (**Symptoms**, **Medicines**, **Doctors**, **Privacy**) or the mobile menu.

## 1. Checking Symptoms (`/symptoms`)
1. Enter your **Main Symptoms** in the text box, use **Voice Input**, or pick symptoms under **Browse Symptoms**.
2. Optionally add **Duration** (`hours`/`days`/`weeks`), **Self-Reported Severity** (`mild`/`moderate`/`severe`), **Symptom Trend** (`improving`/`unchanged`/`worsening`), **Associated Symptoms**, and **Relevant Context**.
3. Click **Analyze Symptoms**.
4. Review:
   - **Emergency Alert (if triggered):** Follow immediate emergency instructions and call **112** in India (regional **108** / **102** availability varies by state/district).
   - **Reported Facts (Your Input):** Your exact inputs separated from interpretations.
   - **Possible Educational Considerations:** Non-diagnostic educational possibilities (no medicine or dosage prescriptions).
   - **Helpful Follow-Up Details:** Suggested questions to discuss with a doctor.

## 2. Using AI Doctor Chat
- Open the **AI Analysis** tab on `/symptoms` (or deep-link `/symptoms?tab=analysis&chat=1`) to ask follow-up educational health questions.
- Critical emergency messages always receive immediate deterministic `112` guidance.
- If the AI service is temporarily unavailable, the chat switches cleanly to **Offline Fallback Mode**.

## 3. Searching Medicines & Verifying Labels (`/medicines`)
1. Enter a medicine or generic name in the **Search** tab.
2. Check the **Verification Status Badge**:
   - **Verified Source: OpenFDA Drug Label** — retrieved from the U.S. FDA Drug Label API.
   - **Unverified Local Reference** — general catalog entry; click **Check OpenFDA Label** to check for an official label excerpt.
3. Prices, stock availability, and Indian Rx/OTC status are explicitly marked **Not verified** — confirm with a licensed pharmacist or doctor.

## 4. Prescription OCR & Camera Scanning (`/medicines`)
1. Open the **Upload Prescription** tab and upload a clear JPG/PNG/WebP/BMP image (max 10 MB).
2. Wait for browser-based Tesseract.js OCR to extract multi-line text.
3. **Always review and edit** the extracted text in the editable box, especially any lines flagged **Manual Review Needed** (low confidence, fuzzy matches, or unclear dosages), then click **Re-parse**.
4. Use **Live Camera Scanner** for real-time camera OCR or native barcode/QR scanning (on supported browsers).

## 5. Doctors & Privacy (`/doctors`, `/privacy`)
- Use `/doctors` for specialty care guidance (no fabricated doctor listings).
- Visit `/privacy` at any time to see how your inputs are handled.
