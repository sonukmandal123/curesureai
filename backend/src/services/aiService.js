import axios from 'axios';

const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';
const MODEL = 'llama-3.3-70b-versatile';

/**
 * Processes medical text using Groq API (Free-tier alternative to Gemini)
 * @param {string} text - The raw OCR text
 * @returns {Promise<Object>} - The structured medical data
 */
export const processMedicalText = async (text) => {
  const GROQ_API_KEY = process.env.GROQ_API_KEY;
  if (!GROQ_API_KEY) {
    throw new Error('GROQ_API_KEY is not configured in .env');
  }

  // const prompt = `
  //   You are an expert medical AI scanner. Analyze the following raw OCR text extracted from a medical prescription or report.
  //   Extract the following information into a valid JSON object:
  //   - patient_name
  //   - medicines (as an array of objects, where each object has: name, dosage, frequency, duration)
  //   - diagnosis
  //   - date

  //   Raw OCR Text:
  //   ${text}

  //   IMPORTANT: Return ONLY the JSON object. Do not include any conversation or markdown markers.
  // `;

  const prompt = `
You are an advanced medical AI system trained to analyze noisy OCR text from medical documents such as prescriptions and diagnostic reports.

Your task is to:
1. Understand the context of the text (even if messy or incomplete).
2. Classify the document type.
3. Extract structured medical information.

---

🎯 OUTPUT FORMAT (STRICT JSON ONLY):

Return ONLY a valid JSON object in this exact format:

{
  "type": "prescription" or "report",
  "patient_name": "",
  "diagnosis": "",
  "medicines": [
    {
      "name": "",
      "dosage": "",
      "frequency": "",
      "duration": ""
    }
  ],
  "doctor_name": "",
  "date": "",
  "report_type": ""
}

---

📌 EXTRACTION RULES:

1. TYPE CLASSIFICATION:
- If medicines, dosages, Rx, or treatment instructions are present → "prescription"
- If lab values, test names, imaging, or results are present → "report"

---

2. PATIENT NAME:
- Extract full name if available
- If unclear → return ""

---

3. MEDICINES:
- Extract ALL medicines mentioned
- Each medicine must include:
  - name (required if detected)
  - dosage (e.g., 500mg, 1 tablet)
  - frequency (e.g., twice daily, OD, BD)
  - duration (e.g., 5 days, 1 week)
- If medicines not found → return empty array []

---

4. DIAGNOSIS:
- Extract disease/condition if mentioned
- If not present → ""

---

5. DOCTOR NAME:
- Extract doctor's name if available
- Look for prefixes like Dr., MD, etc.
- If not found → ""

---

6. DATE:
- Extract date in any format (DD/MM/YYYY, etc.)
- If not found → ""

---

7. REPORT TYPE (ONLY FOR REPORTS):
- Identify type such as:
  - Blood Test
  - MRI
  - X-ray
  - Urine Test
  - CT Scan
- If not a report → ""

---

⚠️ IMPORTANT RULES:

- Return ONLY JSON (no explanation, no markdown, no text)
- Do NOT hallucinate missing data
- If uncertain → use empty string "" or empty array []
- Ensure JSON is valid and properly formatted
- Do NOT include trailing commas

---

🧠 CONTEXT:

The OCR text may contain:
- Spelling mistakes
- Random symbols
- Broken formatting
- Mixed content

You must still extract the best possible structured data.

---

📥 RAW OCR TEXT:
${text}
`;

  try {
    const response = await axios.post(
      GROQ_API_URL,
      {
        model: MODEL,
        messages: [
          {
            role: 'system',
            content: 'You are a precise medical data extraction tool. You always output valid JSON.',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        temperature: 0.1,
        response_format: { type: 'json_object' },
      },
      {
        headers: {
          'Authorization': `Bearer ${GROQ_API_KEY}`,
          'Content-Type': 'application/json',
        },
      }
    );

    const resultText = response.data.choices[0].message.content;
    console.log('[Groq] Raw AI Output:', resultText.substring(0, 100) + '...');
    
    // Safer parsing for potential markdown backticks
    const cleanedJson = resultText.replace(/```json|```/g, '').trim();
    return JSON.parse(cleanedJson);
  } catch (error) {
    console.error('Groq API Error:', error.response?.data || error.message);
    return {
      patient_name: "",
      medicines: [],
      diagnosis: "Failed to extract data intelligently.",
      date: ""
    };
  }
};

/**
 * Specialized extraction for prescriptions using Groq JSON mode
 * @param {string} text - The raw OCR text
 * @returns {Promise<Object>}
 */
export const extractMedicalData = async (text) => {
  const GROQ_API_KEY = process.env.GROQ_API_KEY;
  if (!GROQ_API_KEY) throw new Error('GROQ_API_KEY missing');

  const prompt = `You are analyzing raw OCR text from a scanned medical document. The OCR text may be noisy, misspelled, or incomplete.

Your task: Classify the document and extract structured data.

CLASSIFICATION RULES (VERY IMPORTANT — follow strictly):

TYPE = "prescription" if ANY of these are true:
- Text mentions ANY medicine/drug names (e.g. Paracetamol, Amoxicillin, Cetirizine, Metformin, Azithromycin, Omeprazole, etc.)
- Text contains dosage patterns like: 500mg, 250mg, 1 tablet, 2 caps, 5ml
- Text contains frequency patterns like: OD, BD, TDS, QID, once daily, twice daily, thrice daily, after food, before food, SOS
- Text contains duration patterns like: for 5 days, x 7 days, for 1 week
- Text contains "Rx", "Tab", "Cap", "Syp", "Inj", "Oint", "mg", "ml"
- Text is written by a doctor (has Dr., MBBS, MD, etc.) AND contains treatment instructions
- Text looks like a handwritten or printed doctor's prescription pad

TYPE = "report" ONLY if:
- Text contains lab test values (hemoglobin, WBC, RBC, platelet count, blood sugar, cholesterol, creatinine, etc.)
- Text contains imaging results (MRI findings, X-ray observations, CT scan, ultrasound)
- Text contains "REPORT", "TEST RESULT", "LABORATORY", "PATHOLOGY", "RADIOLOGY"
- Text does NOT contain any medicine names or dosage instructions

DEFAULT: If uncertain, classify as "prescription" (most uploaded medical documents are prescriptions).

Return ONLY valid JSON in this exact format:
{
  "type": "prescription" or "report",
  "diagnosis": "diagnosis or chief complaint if found, else empty string",
  "medicines": [
    {
      "name": "medicine name",
      "dosage": "dosage (e.g. 500mg)",
      "frequency": "frequency (e.g. OD, BD)",
      "duration": "duration (e.g. 5 days)"
    }
  ],
  "doctor_name": "doctor name if found, else empty string",
  "date": "date if found in any format, else empty string",
  "report_type": "only for reports. Empty string for prescriptions"
}

MEDICATION EXTRACTION RULES:
- Extract ONLY the medicine/drug names
- Separate dosage, frequency, and duration into their respective keys. If missing, leave empty.
- If no medicines found, return empty array []
- Do NOT invent medicine names that aren't in the text

RAW OCR TEXT:
${text}`;

  try {
    const response = await axios.post(
      GROQ_API_URL,
      {
        model: MODEL,
        messages: [
          { role: 'system', content: 'You are a medical assistant specializing in document classification and data extraction.' },
          { role: 'user', content: prompt }
        ],
        temperature: 0.1,
        response_format: { type: 'json_object' }
      },
      {
        headers: {
          'Authorization': `Bearer ${GROQ_API_KEY}`,
          'Content-Type': 'application/json'
        }
      }
    );

    const resultText = response.data.choices[0].message.content;
    console.log('[Groq] Raw AI Output (extractMedicalData):', resultText.substring(0, 100) + '...');
    
    // Safer parsing for potential markdown backticks
    const cleanedJson = resultText.replace(/```json|```/g, '').trim();
    return JSON.parse(cleanedJson);
  } catch (error) {
    console.error('Groq Extraction Error:', error.response?.data || error.message);
    throw new Error('Failed to extract data intelligently');
  }
};

/**
 * Generates health insights using Groq API
 * @param {string} timelineDataText - The text representation of the patient's timeline
 * @returns {Promise<Array>} - Array of insight objects
 */
export const generateHealthInsights = async (timelineDataText) => {
  const GROQ_API_KEY = process.env.GROQ_API_KEY;
  if (!GROQ_API_KEY) return [];

  const prompt = `
    Analyze this patient's medical history and provide up to 3 brief insights.
    Return ONLY a JSON array of objects, where each object has:
    - "type": one of 'success', 'warning', 'danger'
    - "title": brief title
    - "description": 1 sentence explanation

    Timeline Data:
    ${timelineDataText}
  `;

  try {
    const response = await axios.post(
      GROQ_API_URL,
      {
        model: MODEL,
        messages: [
          { role: 'system', content: 'You are a medical analyst. Output JSON array.' },
          { role: 'user', content: prompt },
        ],
        temperature: 0.3,
        response_format: { type: 'json_object' },
      },
      {
        headers: {
          'Authorization': `Bearer ${GROQ_API_KEY}`,
          'Content-Type': 'application/json',
        },
      }
    );

    const resultText = response.data.choices[0].message.content;
    // Some models might wrap it in a root object if using json_object mode
    const data = JSON.parse(resultText);
    return Array.isArray(data) ? data : (data.insights || []);
  } catch (error) {
    console.error('Groq Insights Error:', error);
    return [];
  }
};
