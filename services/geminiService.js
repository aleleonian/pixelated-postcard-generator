// This service now calls our own backend, not the Gemini API directly.
export async function editImageWithGemini(prompt, base64ImageData, mimeType) {
  try {
    const response = await fetch('/api/edit-image', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        prompt,
        base64ImageData,
        mimeType,
      }),
    });

    const result = await response.json();

    if (!response.ok) {
      // Use the message from the backend's JSON response, or a default.
      throw new Error(result.message || `Server responded with status: ${response.status}`);
    }
    
    return result;
  } catch (error) {
    console.error("Error calling backend API:", error);
    // Re-throw the error so the component can catch it and display it to the user.
    throw new Error(`Failed to communicate with the server. Details: ${error.message}`);
  }
}

// New function to handle multiple images
export async function editImagesWithGemini(prompt, uploadedImages) {
  try {
    const response = await fetch('/api/edit-images', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        prompt,
        images: uploadedImages,
      }),
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || `Server responded with status: ${response.status}`);
    }
    
    return result;
  } catch (error) {
    console.error("Error calling backend API:", error);
    throw new Error(`Failed to communicate with the server. Details: ${error.message}`);
  }
}
