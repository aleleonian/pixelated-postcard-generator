
export interface UploadedImage {
  base64: string;
  mimeType: string;
  previewUrl: string;
}

export interface EditedImageResult {
  image: string; // base64 data URL
  text: string;
}
