import React, { useState, useCallback, useRef, DragEvent } from 'react';
import { fileToBase64 } from '../utils/fileUtils.ts';
import { UploadedImage } from '../types.ts';

// Add interface for component props for type safety
interface ImageUploadProps {
  onImageUpload: (image: UploadedImage) => void;
  disabled: boolean;
}

export const ImageUpload = ({ onImageUpload, disabled }: ImageUploadProps) => {
  // Add types for state and ref
  const [preview, setPreview] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = useCallback(async (files: FileList | null) => {
    if (files && files[0]) {
      const file = files[0];
      try {
        const { base64, previewUrl, mimeType } = await fileToBase64(file);
        setPreview(previewUrl);
        onImageUpload({ base64, previewUrl, mimeType });
      } catch (error) {
        console.error("Error converting file:", error);
      }
    }
  }, [onImageUpload]);

  // Add types for event handlers
  const onDragEnter = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!disabled) setIsDragging(true);
  };
  const onDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };
  const onDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };
  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (!disabled) handleFileChange(e.dataTransfer.files);
  };

  const onButtonClick = () => {
    fileInputRef.current?.click();
  };

  const dropzoneClasses = `
    border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-all duration-300
    ${isDragging ? 'border-sky-400 bg-sky-900/50' : 'border-slate-600 hover:border-sky-500 hover:bg-slate-800/50'}
    ${disabled ? 'cursor-not-allowed bg-slate-800 opacity-50' : ''}
  `;

  return (
    <div
      className={dropzoneClasses}
      onDragEnter={onDragEnter}
      onDragLeave={onDragLeave}
      onDragOver={onDragOver}
      onDrop={onDrop}
      onClick={onButtonClick}
    >
      <input
        type="file"
        ref={fileInputRef}
        className="hidden"
        accept="image/png, image/jpeg, image/webp"
        onChange={(e) => handleFileChange(e.target.files)}
        disabled={disabled}
      />
      {preview ? (
        <div className="relative group">
          <img src={preview} alt="Preview" className="mx-auto max-h-64 rounded-md" />
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
            <p className="text-white font-semibold">Click or drop to change image</p>
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <p className="mt-2 text-slate-400">
                <span className="font-semibold text-sky-400">Click to upload</span> or drag and drop
            </p>
            <p className="text-xs text-slate-500 mt-1">PNG, JPG, WEBP</p>
        </div>
      )}
    </div>
  );
};
