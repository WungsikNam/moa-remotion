// ElevenLabs TTS 자동 음성 생성 스크립트
// 사용법: node scripts/generate-vo-elevenlabs.js "YOUR_API_KEY" "텍스트" "output.mp3"

const fs = require('fs');
const https = require('https');

const VOICE_ID = 'PDoCXqBQFGsvfO0hNkEs'; // 한국어 남성 음성
const MODEL_ID = 'eleven_multilingual_v2';
const API_URL = `https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}`;

const [,, apiKey, text, output] = process.argv;
if (!apiKey || !text || !output) {
  console.error('사용법: node scripts/generate-vo-elevenlabs.js "YOUR_API_KEY" "텍스트" "output.mp3"');
  process.exit(1);
}

const data = JSON.stringify({
  text,
  model_id: MODEL_ID,
  output_format: 'mp3_44100_128',
});

const options = {
  method: 'POST',
  headers: {
    'xi-api-key': apiKey,
    'Content-Type': 'application/json',
    'Accept': 'audio/mpeg',
  },
};

const req = https.request(API_URL, options, (res) => {
  if (res.statusCode !== 200) {
    console.error('API 오류:', res.statusCode);
    res.resume();
    return;
  }
  const file = fs.createWriteStream(output);
  res.pipe(file);
  file.on('finish', () => {
    file.close();
    console.log('음성 파일 생성 완료:', output);
  });
});

req.on('error', (e) => {
  console.error('요청 오류:', e);
});

req.write(data);
req.end();
