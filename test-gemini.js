const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function test() {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    const res = await model.generateContent("Say hi");
    console.log("gemini-1.5-flash works!", res.response.text());
  } catch(e) {
    console.error("1.5-flash FAILED:", e.message);
  }
  
  try {
    const model2 = genAI.getGenerativeModel({ model: "gemini-pro" });
    const res2 = await model2.generateContent("Say hi");
    console.log("gemini-pro works!", res2.response.text());
  } catch(e) {
      console.error("gemini-pro FAILED:", e.message);
  }
}
test();
