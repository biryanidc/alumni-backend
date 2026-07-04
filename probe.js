require('dotenv').config();

async function checkModels() {
  const key = process.env.GEMINI_API_KEY;
  const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${key}`;
  
  try {
    const response = await fetch(url);
    const data = await response.json();
    
    console.log("--- YOUR SUPPORTED MODELS ---");
    data.models.forEach(model => {
      // We only want models that support text generation
      if (model.supportedGenerationMethods && model.supportedGenerationMethods.includes("generateContent")) {
          console.log(model.name.replace('models/', ''));
      }
    });
  } catch (error) {
    console.log("Network error:", error);
  }
}

checkModels();