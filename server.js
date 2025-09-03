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
// Increase limit to allow for larger base64 image data (multiple images)
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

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
// app.post('/api/edit-images', async (req, res) => {
//   if (!process.env.GEMINI_API_KEY) {
//     return res.status(500).json({ message: 'Server is not configured with an API key.' });
//   }

//   const { prompt, images } = req.body;
//   if (!prompt || !images || !Array.isArray(images) || images.length === 0) {
//     return res.status(400).json({ message: 'Missing required fields: prompt and images array' });
//   }

//   try {
//     // Validate all images first
//     const validImages = [];
//     const errors = [];

//     for (let i = 0; i < images.length; i++) {
//       const image = images[i];
//       if (!image.base64 || !image.mimeType) {
//         console.error(`Image ${i} missing base64 or mimeType`);
//         errors.push({
//           error: `Image ${i + 1} is missing required data`,
//           fileName: image.fileName || `image_${i + 1}`
//         });
//       } else {
//         validImages.push(image);
//       }
//     }

//     if (validImages.length === 0) {
//       return res.status(400).json({ 
//         message: 'No valid images provided',
//         errors 
//       });
//     }

//     // Process images in batches of up to 3 (Gemini works best with up to 3 images)
//     const BATCH_SIZE = 3;
//     const results = [];

//     console.log(`Processing ${validImages.length} images in batches of ${BATCH_SIZE}`);

//     for (let i = 0; i < validImages.length; i += BATCH_SIZE) {
//       const batch = validImages.slice(i, i + BATCH_SIZE);
//       console.log(`Processing batch ${Math.floor(i / BATCH_SIZE) + 1}: ${batch.length} images (${batch.map(img => img.fileName || `image_${i + batch.indexOf(img) + 1}`).join(', ')})`);

//       // Build content parts for this batch
//       const contentParts = [];

//       batch.forEach((image) => {
//         contentParts.push({ 
//           inlineData: { 
//             data: image.base64, 
//             mimeType: image.mimeType 
//           } 
//         });
//       });

//       // Add prompt for this batch
//       const batchPrompt = batch.length === 1 
//         ? `${prompt}\n\nPlease generate exactly 1 edited image corresponding to the input image provided.`
//         : `${prompt}\n\nPlease generate exactly ${batch.length} edited images - one corresponding to each of the ${batch.length} input images provided.`;
//       contentParts.push({ text: batchPrompt });

//       try {
//         // Make API call for this batch
//         const response = await ai.models.generateContent({
//           model: 'gemini-2.5-flash-image-preview',
//           contents: {
//             parts: contentParts,
//           },
//           config: {
//             responseModalities: [Modality.IMAGE, Modality.TEXT],
//           },
//         });

//         // Process the batch response
//         let resultText = "";
//         let batchImageIndex = 0;

//         if (response.candidates && response.candidates[0].content.parts) {
//           const responseParts = response.candidates[0].content.parts;
//           const imagePartsCount = responseParts.filter(part => part.inlineData).length;
//           console.log(`Batch returned ${imagePartsCount} images (expected ${batch.length})`);

//           for (const part of responseParts) {
//             if (part.text) {
//               resultText += part.text + "\n";
//             } else if (part.inlineData) {
//               const resultImage = `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
//               const originalImage = batch[batchImageIndex] || {};

//               results.push({
//                 image: resultImage,
//                 text: resultText.trim(),
//                 fileName: originalImage.fileName || `image_${i + batchImageIndex + 1}`
//               });

//               batchImageIndex++;
//               resultText = "";
//             }
//           }

//           // Handle missing results from this batch
//           while (batchImageIndex < batch.length) {
//             const originalImage = batch[batchImageIndex] || {};
//             results.push({
//               error: `No result image generated for ${originalImage.fileName || `image_${i + batchImageIndex + 1}`}`,
//               fileName: originalImage.fileName || `image_${i + batchImageIndex + 1}`
//             });
//             batchImageIndex++;
//           }
//         } else {
//           // No results from API for this batch
//           const safetyInfo = response.candidates?.[0]?.finishReason;
//           batch.forEach((image, index) => {
//             results.push({
//               error: `API did not return images. Reason: ${safetyInfo || 'Unknown'}`,
//               fileName: image.fileName || `image_${i + index + 1}`
//             });
//           });
//         }
//       } catch (batchError) {
//         console.error(`Error processing batch ${Math.floor(i / BATCH_SIZE) + 1}:`, batchError);
//         // Add error results for this batch
//         batch.forEach((image, index) => {
//           results.push({
//             error: `Failed to process image: ${batchError.message}`,
//             fileName: image.fileName || `image_${i + index + 1}`
//           });
//         });
//       }
//     }

//     // Include any validation errors
//     const allResults = [...results, ...errors];
//     res.json({ results: allResults });

//   } catch (error) {
//     console.error("Error calling Gemini API for multiple images:", error);
//     res.status(500).json({ message: `Failed to generate images. Details: ${error.message}` });
//   }
// });

app.post('/api/edit-images', async (req, res) => {
  if (!process.env.GEMINI_API_KEY) {
    return res.status(500).json({ message: 'Server is not configured with an API key.' });
  }

  const { prompt, images } = req.body;
  if (!prompt || !images || !Array.isArray(images) || images.length === 0) {
    return res.status(400).json({ message: 'Missing required fields: prompt and images array' });
  }

  try {
    // Validate images (keep only those with base64 + mimeType)
    const validImages = images
      .filter(img => img?.base64 && img?.mimeType)
      .slice(0, 3); // ensure max 3 refs

    if (validImages.length === 0) {
      return res.status(400).json({ message: 'No valid images provided' });
    }

    // Compose a single-scene instruction. Key: “ONE image”, “exactly three characters”, “no extras”.
    const singleScenePrompt = `
You are composing a SINGLE pixel-art “postcard” (one output image only).

Use the uploaded avatars STRICTLY as visual references for appearance (face, hair, clothing, accessories).
Do NOT treat any single upload as the canvas to edit; instead COMPOSE a NEW scene that includes ALL the avatars TOGETHER.

Constraints:
- Output exactly ONE image (one canvas, one file).
- Show exactly the amount of characters that were uploaded. Only  add other background characters, crowds, or NPCs if necessary.
- Place all the avatars TOGETHER in the SAME frame on the desired background / setting.
- Think "group selfie / posed group shot" in SNES 16-bit style: smooth pixel shading, detailed sprites, retro vibe.
- Maintain each avatar’s clothing and accessories; you may adjust pose/expression for a natural group pose.
- No text overlays, no borders, no collage. One unified scene.
- Background can include beach, ocean, sunset sky, Sugarloaf/Corcovado silhouettes.
- The uploads are for APPEARANCE REFERENCE ONLY. Do NOT produce separate images or one image per upload.

If you generate more than one candidate internally, each candidate must still contain all the avatars TOGETHER in one frame. But return only ONE final image.
`;

    // Build content: put the instruction text, then the reference images
    const parts = [
      { text: singleScenePrompt + '\n\nUser style note:\n' + prompt }
    ];
    for (const image of validImages) {
      parts.push({
        inlineData: {
          data: image.base64,
          mimeType: image.mimeType
        }
      });
    }

    // Call Gemini for ONE image candidate, image-only modality preferred
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image-preview',
      contents: { parts },
      config: {
        // Important: one candidate, and include IMAGE modality
        candidateCount: 1,
        responseModalities: [Modality.IMAGE],
        // (optional) maxOutputTokens is irrelevant for image, but harmless if present
      },
      // (optional) safetySettings: [...]
    });

    // Extract the first inline image from the first candidate
    const candidate = response?.candidates?.[0];
    const imagePart = candidate?.content?.parts?.find(p => p.inlineData && p.inlineData.data);

    if (!imagePart) {
      const reason = candidate?.finishReason || 'No image returned';
      return res.status(502).json({ message: `Model did not return an image. Reason: ${reason}` });
    }

    const resultImage = `data:${imagePart.inlineData.mimeType};base64,${imagePart.inlineData.data}`;
    return res.json({
      results: [
        {
          image: resultImage,
          text: '', // you asked for image; keep any text separate if you want
          fileName: 'pixel_postcard.png'
        }
      ]
    });

  } catch (err) {
    console.error('Gemini single-scene error:', err);
    return res.status(500).json({ message: `Failed to generate image: ${err.message}` });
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
app.get('*', (_, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// --- Start Server ---
app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});
