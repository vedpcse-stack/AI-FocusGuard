import axios from 'axios';

const EXPRESS_URL = 'http://localhost:5000/api';

const runTest = async () => {
  console.log('=== STARTING INTEGRATION TEST ===');

  let token = '';
  let userId = '';

  // 1. User Registration / Login
  try {
    console.log('Attempting to register test student...');
    const regRes = await axios.post(`${EXPRESS_URL}/auth/register`, {
      name: 'Test Student',
      email: `student_${Date.now()}@test.com`,
      password: 'password123',
      role: 'student'
    });
    token = regRes.data.token;
    userId = regRes.data._id;
    console.log('Registration Successful! User ID:', userId);
  } catch (err) {
    console.log('Registration failed (might already exist), trying login...');
    try {
      const loginRes = await axios.post(`${EXPRESS_URL}/auth/login`, {
        email: 'student@test.com',
        password: 'password123'
      });
      token = loginRes.data.token;
      userId = loginRes.data._id;
      console.log('Login Successful! User ID:', userId);
    } catch (loginErr) {
      console.error('Auth test failed:', loginErr.response?.data || loginErr.message);
      process.exit(1);
    }
  }

  // Configure axios authorization
  const client = axios.create({
    baseURL: EXPRESS_URL,
    headers: { Authorization: `Bearer ${token}` }
  });

  // 2. Start Study Session
  let sessionId = '';
  try {
    console.log('\nStarting study session...');
    const startRes = await client.post('/sessions/start');
    sessionId = startRes.data._id;
    console.log('Session started! Session ID:', sessionId);
  } catch (err) {
    console.error('Start session failed:', err.response?.data || err.message);
    process.exit(1);
  }

  // 3. Log mock frame (Tiny 1x1 black JPEG pixel)
  const mockFrame = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=';
  
  try {
    console.log('\nSending base64 frame to Express (for Django CV processing)...');
    const logRes = await client.post('/sessions/log', {
      sessionId,
      image: mockFrame,
      elapsedSeconds: 5,
      stats: {
        blinkRate: 12,
        eyeClosureTime: 0,
        alertCount: 0,
        blinkCount: 2,
        faceDetectionRatio: 100
      }
    });
    console.log('Frame processed! Django returned metrics:');
    console.log(JSON.stringify(logRes.data, null, 2));
  } catch (err) {
    console.error('Frame logging failed:', err.response?.data || err.message);
    process.exit(1);
  }

  // 4. End Study Session
  try {
    console.log('\nEnding study session (to trigger aggregate predictions and leaderboard)...');
    const endRes = await client.post('/sessions/end', {
      sessionId,
      duration: 10
    });
    console.log('Session ended! Saved calculations:');
    console.log(`Average Focus Score: ${endRes.data.averageFocusScore}%`);
    console.log(`Average Productivity: ${endRes.data.averageProductivityScore}%`);
  } catch (err) {
    console.error('End session failed:', err.response?.data || err.message);
    process.exit(1);
  }

  // 5. Verify Leaderboard
  try {
    console.log('\nFetching leaderboard rankings...');
    const leadRes = await client.get('/leaderboard');
    console.log('Leaderboard Rankings top list:');
    leadRes.data.forEach((entry, idx) => {
      console.log(`${idx + 1}. ${entry.userId.name} - ${entry.studyHours} hrs, ${Math.round(entry.focusScore)}% focus`);
    });
  } catch (err) {
    console.error('Leaderboard query failed:', err.response?.data || err.message);
    process.exit(1);
  }

  console.log('\n=== ALL INTEGRATION TESTS PASSED SUCCESSFULLY ===');
  process.exit(0);
};

runTest();
