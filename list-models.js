const https = require('https');
require('dotenv').config();

const key = process.env.GEMINI_API_KEY;
console.log("Using key starting with:", key ? key.substring(0, 10) + "..." : "undefined");

https.get(`https://generativelanguage.googleapis.com/v1beta/models?key=${key}`, (res) => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    console.log("Status Code:", res.statusCode);
    if (res.statusCode !== 200) {
      console.log("Error Body:", data);
    } else {
      const models = JSON.parse(data).models;
      console.log("Models available:", models.map(m => m.name).join(', '));
    }
  });
}).on('error', console.error);
