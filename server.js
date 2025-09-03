import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Modality } from "@google/genai";

// --- Basic Setup ---
const app = express();
const port = process.env.PORT || 3000;
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// --- Gemini API Setup ---
if (!process.env.GEMINI_API_KEY) {
  console.warn("API_KEY environment variable not set. API calls will fail.");
}
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// --- Middleware ---
// Increase limit to allow for larger base64 image data
app.use(express.json({ limit: '10mb' }));

// --- API Route ---
app.post('/api/edit-image', async (req, res) => {
  if (!process.env.GEMINI_API_KEY) {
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

// --- API Route for Multiple Images ---
app.post('/api/edit-images', async (req, res) => {
  if (!process.env.GEMINI_API_KEY) {
    return res.status(500).json({ message: 'Server is not configured with an API key.' });
  }

  const { prompt, images } = req.body;
  if (!prompt || !images || !Array.isArray(images) || images.length === 0) {
    return res.status(400).json({ message: 'Missing required fields: prompt and images array' });
  }

  try {
    const results = [];
    
    // Process each image separately
    for (let i = 0; i < images.length; i++) {
      const image = images[i];
      if (!image.base64 || !image.mimeType) {
        console.error(`Image ${i} missing base64 or mimeType`);
        results.push({
          error: `Image ${i + 1} is missing required data`,
          fileName: image.fileName || `image_${i + 1}`
        });
        continue;
      }

      try {
        const response = await ai.models.generateContent({
          model: 'gemini-2.5-flash-image-preview',
          contents: {
            parts: [
              { inlineData: { data: image.base64, mimeType: image.mimeType } },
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
          results.push({
            error: `API did not return an image for ${image.fileName || `image ${i + 1}`}. Reason: ${safetyInfo || 'Unknown'}`,
            fileName: image.fileName || `image_${i + 1}`
          });
        } else {
          results.push({
            image: resultImage,
            text: resultText.trim(),
            fileName: image.fileName || `image_${i + 1}`
          });
        }

      } catch (imageError) {
        console.error(`Error processing image ${i}:`, imageError);
        results.push({
          error: `Failed to process ${image.fileName || `image ${i + 1}`}: ${imageError.message}`,
          fileName: image.fileName || `image_${i + 1}`
        });
      }
    }

    res.json({ results });

  } catch (error) {
    console.error("Error calling Gemini API for multiple images:", error);
    res.status(500).json({ message: `Failed to generate images. Details: ${error.message}` });
  }
});

// --- Static File Serving ---
// Serve static files from the root directory.
// This includes a workaround to correctly serve .ts/.tsx files as JavaScript.
app.use(express.static(__dirname, {
  setHeaders: (res, filePath) => {
    const ext = path.extname(filePath);
    if (ext === '.tsx' || ext === '.ts' || ext === '.js' || ext === '.jsx') {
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
