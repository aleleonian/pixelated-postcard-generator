import { UploadedImage } from '../types.ts';

// Add type annotations for the file parameter and the Promise return value
export const fileToBase64 = (file: File): Promise<UploadedImage> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      if (typeof reader.result !== 'string') {
        return reject(new Error('FileReader did not return a string.'));
      }
      const dataUrl = reader.result;
      // The result includes the data URL scheme (e.g., "data:image/png;base64,"), we need to extract just the base64 part.
      const base64 = dataUrl.split(',')[1];
      resolve({ base64, previewUrl: dataUrl, mimeType: file.type });
    };
    reader.onerror = error => reject(error);
  });
};
