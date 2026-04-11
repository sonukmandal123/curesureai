# 🏥 CureSure

### 👉 “Safe and Sure, with CureSure.”

CureSure is an **AI-powered Unified Personal Health Record and Secure Medical Data Sharing Platform** that allows users to upload prescriptions/reports, automatically extract medical insights using AI, and securely share records with doctors via QR codes or links.

---

# 🚀 Live Features

## 🧠 AI-Powered Medical Processing
- Upload prescriptions or medical reports
- OCR extracts text from images
- AI (Groq) converts text into structured medical data:
  - Diagnosis
  - Medicines
  - Doctor name
  - Report type

---

## 📁 Smart Medical Records System
- Automatically categorizes:
  - 📄 Prescription
  - 🧪 Medical Report
- Stores structured data in MongoDB
- Displays in clean dashboard UI

---

## 📲 QR-Based Secure Sharing System
- Generate QR code for selected records
- Share instantly with doctors
- No login required for viewing (secured via token)
- Time-limited access support

---

## 🤖 Telegram Bot Integration
- Send prescriptions via Telegram bot
- System automatically:
  - Downloads image
  - Extracts text (OCR)
  - Processes using AI
  - Stores in database
  - Sends confirmation back

---

## 👨‍⚕️ Doctor Access System
- Doctors can view shared records
- Role-based authentication system
- Secure access control

---

## 📊 Health Dashboard
- Overview of patient health:
  - Blood group
  - Allergies
  - Chronic conditions
  - Insurance details
- Clean modern medical UI

---

# 🧰 Tech Stack

## Frontend
- React.js (Vite)
- Tailwind CSS
- Axios

## Backend
- Node.js
- Express.js
- MongoDB + Mongoose

## AI / Automation
- Groq API (LLaMA 3)
- OCR.space (or OCR service)
- Telegram Bot API

## Storage
- Cloudinary (file storage)

## Security
- JWT Authentication
- Role-based access control

---

# 🧠 System Architecture
