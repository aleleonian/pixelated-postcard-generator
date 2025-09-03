import dotenv from 'dotenv';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Modality } from "@google/genai";
dotenv.config();

// --- Basic Setup ---
const app = express();
const port = process.env.PORT || 3000;
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// --- Gemini API Setup ---
if (!process.env.API_KEY) {
  console.warn("API_KEY environment variable not set. API calls will fail.");
}
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// --- Middleware ---
// Increase limit to allow for larger base64 image data
app.use(express.json({ limit: '10mb' }));

// --- API Route ---
app.post('/api/edit-image', async (req, res) => {
  if (!process.env.API_KEY) {
    return res.status(500).json({ message: 'Server is not configured with an API key.' });
  }

  const { prompt, base64ImageData, mimeType } = req.body;
  if (!prompt || !base64ImageData || !mimeType) {
    return res.status(400).json({ message: 'Missing required fields: prompt, base64ImageData, mimeType' });
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image-preview',
      contents: {
        parts: [
          { inlineData: { data: base64ImageData, mimeType: mimeType } },
          { text: prompt },
        ],
      },
      config: {
        responseModalities: [Modality.IMAGE, Modality.TEXT],
      },
    });

    let resultImage = null;
    let resultText = "";

    if (response.candidates && response.candidates[0].content.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.text) {
          resultText += part.text + "\n";
        } else if (part.inlineData) {
          resultImage = `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
        }
      }
    }

    if (!resultImage) {
      const safetyInfo = response.candidates?.[0]?.finishReason;
      const safetyMessage = `API did not return an image. This could be due to a safety block (Reason: ${safetyInfo || 'Unknown'}).`;
      return res.status(500).json({ message: safetyMessage });
    }

    res.json({ image: resultImage, text: resultText.trim() });

  } catch (error) {
    console.error("Error calling Gemini API:", error);
    res.status(500).json({ message: `Failed to generate image. Details: ${error.message}` });
  }
});


// --- Static File Serving ---
// Serve static files from the root directory.
// This includes a workaround to correctly serve .ts/.tsx files as JavaScript.
app.use(express.static(__dirname, {
  setHeaders: (res, filePath) => {
    if (path.extname(filePath) === '.tsx' || path.extname(filePath) === '.ts') {
      res.setHeader('Content-Type', 'application/javascript');
    }
  }
}));

// Fallback to index.html for any other requests
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// --- Start Server ---
app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});
