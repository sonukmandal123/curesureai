// Test script: simulates a real frontend upload to the running backend
import dotenv from 'dotenv';
dotenv.config();

import axios from 'axios';
import FormData from 'form-data';

// First, login to get a token
async function getToken() {
  try {
    // Try to login with test credentials
    const res = await axios.post('http://localhost:5000/api/auth/login', {
      email: 'test@test.com',
      password: 'test1234'
    });
    return res.data.token;
  } catch (err) {
    console.log('Login failed, trying to find another way...');
    console.log('Error:', err.response?.data || err.message);
    return null;
  }
}

async function testUpload(token) {
  if (!token) {
    console.log('No token available. Please provide a valid JWT token.');
    return;
  }

  console.log('Token obtained. Testing upload...');

  // Create a small test image buffer (1x1 white PNG)
  const pngBuffer = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==',
    'base64'
  );

  const form = new FormData();
  form.append('file', pngBuffer, {
    filename: 'test_prescription.jpg',
    contentType: 'image/jpeg',
  });

  try {
    const res = await axios.post('http://localhost:5000/api/records/upload', form, {
      headers: {
        ...form.getHeaders(),
        'Authorization': `Bearer ${token}`,
      },
      timeout: 120000,
    });
    console.log('✅ Upload SUCCESS:', res.data.message);
    console.log('Record:', JSON.stringify(res.data.record, null, 2));
  } catch (err) {
    console.log('❌ Upload FAILED:');
    console.log('Status:', err.response?.status);
    console.log('Error:', err.response?.data);
  }
}

async function main() {
  const token = await getToken();
  if (token) {
    await testUpload(token);
  }
}

main();
