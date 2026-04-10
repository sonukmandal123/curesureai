// Test the improved classification prompt
import dotenv from 'dotenv';
dotenv.config();

import { extractMedicalData } from '../src/services/aiService.js';

// Sample texts similar to what OCR would extract from prescriptions
const prescriptionText1 = `
Dr. Sharma MBBS MD
Reg No: 12345
Date: 20-02-2022
Patient: John

Rx
1. Tab Paracetamol 500mg - 1 tab BD x 5 days
2. Cap Amoxicillin 250mg - 1 cap TDS x 7 days  
3. Syp Cough Relief 5ml - after food
`;

const prescriptionText2 = `
MBBS (Govt. Medical College, Thrissur) M.D. Paediatrics (JIPMER)
Dr. Rajesh Kumar
20-02-2022
Tab Crocin 500mg
Syp Meftal P
Follow up after 3 days
`;

const reportText = `
PATHOLOGY LAB REPORT
Date: 25-08-2011
Patient: Jane Doe
Test: Complete Blood Count
Hemoglobin: 12.5 g/dl
WBC: 8000/cumm
RBC: 4.5 million/cumm
Platelet Count: 250000/cumm
Blood Sugar (Fasting): 95 mg/dl
`;

async function test() {
  console.log('=== CLASSIFICATION TEST ===\n');
  
  console.log('--- Test 1: Clear Prescription ---');
  const r1 = await extractMedicalData(prescriptionText1);
  console.log('Type:', r1.type, r1.type === 'prescription' ? '✅' : '❌');
  console.log('Medications:', r1.medications);
  console.log();
  
  console.log('--- Test 2: Ambiguous Prescription (doctor qualifications + meds) ---');
  const r2 = await extractMedicalData(prescriptionText2);
  console.log('Type:', r2.type, r2.type === 'prescription' ? '✅' : '❌');
  console.log('Medications:', r2.medications);
  console.log();
  
  console.log('--- Test 3: Lab Report ---');
  const r3 = await extractMedicalData(reportText);
  console.log('Type:', r3.type, r3.type === 'report' ? '✅' : '❌');
  console.log('Report Type:', r3.report_type);
  console.log();
  
  console.log('=== DONE ===');
}

test();
