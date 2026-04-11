# 🏥 CureSure

### 👉 “Safe and Sure, with CureSure.”

CureSure is an **AI-powered Unified Personal Health Record and Secure Medical Data Sharing Platform** that allows users to upload prescriptions and medical reports, automatically extract structured medical data using AI, and securely share records with doctors via QR codes or secure links.

---

## deployed link - https://cure-sure.vercel.app/

# 🚀 Features

## 🧠 AI Medical Processing Pipeline
- Upload prescriptions or reports (image/PDF)
- OCR extracts raw medical text
- AI (Groq LLaMA3) converts text into structured JSON:
  - Diagnosis / Issue
  - Medicines (name, dosage, frequency, duration)
  - Doctor name
  - Date
  - Report type (MRI, Blood test, X-ray, etc.)

---

## 📁 Smart Medical Records System
- Automatically categorizes uploads:
  - 📄 Prescription
  - 🧪 Report
- Stores structured data in MongoDB
- Displays in a clean medical dashboard

---

## 📲 QR-Based Secure Sharing
- Generate QR code for selected records
- QR opens secure link for doctor access
- Token-based authentication
- Optional expiry time for security

---

## 🤖 Telegram Bot Integration
- Send prescription/report via Telegram bot
- System automatically:
  - Downloads image
  - Runs OCR
  - Processes AI extraction
  - Stores record in DB
  - Sends summary back to user

---

## 👨‍⚕️ Doctor Access System
- Role-based access (Patient / Doctor / Admin)
- Doctors can view shared records securely
- Time-bound access support

---

## 📊 Health Dashboard
- Overview:
  - Blood group
  - Allergies
  - Chronic conditions
  - Insurance details
- Clean, modern medical UI

---

# 🧰 Tech Stack

## Frontend
- React (Vite)
- Tailwind CSS
- Axios

## Backend
- Node.js
- Express.js
- MongoDB + Mongoose

## AI / Automation
- Groq API (LLaMA3)
- OCR.space API
- Telegram Bot API

## Storage
- Cloudinary (file storage)

## Security
- JWT Authentication
- Role-based access control
- Secure QR token system

---

# 🧠 System Architecture

User Upload / Telegram Bot  
        ↓  
OCR Processing (Image → Text)  
        ↓  
AI Processing (Groq LLM)  
        ↓  
Structured JSON Output  
        ↓  
MongoDB Storage  
        ↓  
Dashboard + QR Sharing  

---

# 📦 Core Data Format

```json
{
  "type": "prescription | report",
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
