import { GoogleGenerativeAI } from '@google/generative-ai';

let genAI;

export const initGemini = () => {
  if (!genAI && process.env.GEMINI_API_KEY) {
    genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  }
};

export const processMedicalText = async (text) => {
  initGemini();
  if (!genAI) throw new Error('Gemini API key not configured');

  // Using a solid model, 1.5-flash or pro. 
  // For production, maybe pro for complex extraction.
  const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
  
  const prompt = `
    You are an expert medical AI assistant. Extract structured medication data from the following raw OCR text extracted from a prescription or medical sheet.
    Return ONLY a JSON array with objects containing these strict keys: "name", "dosage", "frequency", "duration". 
    If no medications are found, return an empty array [].
    Raw OCR Text: ${text}
  `;
  
  try {
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const textOutput = await response.text();
    
    // Clean markdown if AI wraps it
    const cleanedText = textOutput.replace(/```json/g, '').replace(/```/g, '').trim();
    return JSON.parse(cleanedText);
  } catch (error) {
    console.error('Gemini API Error:', error);
    return [];
  }
};

export const generateHealthInsights = async (timelineDataText) => {
  initGemini();
  if (!genAI) throw new Error('Gemini API key not configured');

  const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
  const prompt = `
    You are a medical AI. Analyze this patient's medical timeline events and provide up to 3 brief health insights/warnings.
    Return the response ONLY as a JSON array of objects, where each object has:
    - "type": must be exactly one of 'success' | 'warning' | 'danger'
    - "title": brief title (e.g., 'Regular Checkups Maintained')
    - "description": short description (1 sentence).

    Timeline Data:
    ${timelineDataText}
  `;
  try {
     const result = await model.generateContent(prompt);
     const response = await result.response;
     const textOutput = await response.text();
     const cleanedText = textOutput.replace(/```json/g, '').replace(/```/g, '').trim();
     return JSON.parse(cleanedText);
  } catch (error) {
    console.error('Gemini insights error:', error);
    return [];
  }
};
