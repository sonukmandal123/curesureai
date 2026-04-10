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

  const prompt = `
    You are an expert medical AI scanner. Analyze the following raw OCR text extracted from a medical prescription or report.
    Extract the following information into a valid JSON object:
    - patient_name
    - medicines (as an array of objects, where each object has: name, dosage, frequency, duration)
    - diagnosis
    - date

    Raw OCR Text:
    ${text}

    IMPORTANT: Return ONLY the JSON object. Do not include any conversation or markdown markers.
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
    return JSON.parse(resultText);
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
