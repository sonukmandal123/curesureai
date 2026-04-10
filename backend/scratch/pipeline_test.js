// Test OCR with a real JPEG mime type (same as browser upload)
import dotenv from 'dotenv';
dotenv.config();

import { extractTextFromImageBuffer } from '../src/services/ocrService.js';
import { extractMedicalData } from '../src/services/aiService.js';
import fs from 'fs';

async function testPipeline() {
  console.log('=== FULL PIPELINE TEST ===\n');
  
  // Create a tiny test image with some text (a 1x1 pixel won't have text, but tests the API flow)
  // We'll use a hardcoded small prescription-like buffer
  const testBuffer = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==',
    'base64'
  );
  
  // Step 1: Test OCR with image/jpeg (most common upload type)
  console.log('--- Step 1: OCR.space (image/jpeg) ---');
  try {
    const text = await extractTextFromImageBuffer(testBuffer, 'image/jpeg');
    console.log('OCR Result:', text ? `"${text.substring(0, 100)}"` : '(empty - expected for test image)');
    console.log('✅ OCR.space service works!\n');
  } catch (err) {
    console.error('❌ OCR FAILED:', err.message, '\n');
    return;
  }

  // Step 2: Test OCR with image/png
  console.log('--- Step 2: OCR.space (image/png) ---');
  try {
    const text = await extractTextFromImageBuffer(testBuffer, 'image/png');
    console.log('OCR Result:', text ? `"${text.substring(0, 100)}"` : '(empty - expected for test image)');
    console.log('✅ OCR.space PNG works!\n');
  } catch (err) {
    console.error('❌ OCR PNG FAILED:', err.message, '\n');
  }

  // Step 3: Test Groq with sample text
  console.log('--- Step 3: Groq AI (extractMedicalData) ---');
  try {
    const sampleText = 'Dr. Sharma prescribed Tab Paracetamol 500mg thrice daily for 5 days. Diagnosis: Viral Fever. Date: 10/04/2026.';
    const aiResult = await extractMedicalData(sampleText);
    console.log('AI Result:', JSON.stringify(aiResult, null, 2));
    console.log('✅ Groq AI works!\n');
  } catch (err) {
    console.error('❌ GROQ FAILED:', err.message, '\n');
  }

  console.log('=== PIPELINE TEST COMPLETE ===');
}

testPipeline();
