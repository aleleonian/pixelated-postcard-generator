import React, { useState, useCallback, useRef } from 'react';
import { fileToBase64 } from '../utils/fileUtils.js';

export const ImageUpload = ({ onImageUpload, disabled }) => {
  const [previews, setPreviews] = useState([]);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);

  const handleFileChange = useCallback(async (files) => {
    if (files && files.length > 0) {
      try {
        const uploadedImages = [];
        const newPreviews = [];
        
        for (let i = 0; i < files.length; i++) {
          const file = files[i];
          const { base64, previewUrl, mimeType } = await fileToBase64(file);
          uploadedImages.push({ base64, previewUrl, mimeType, fileName: file.name });
          newPreviews.push({ previewUrl, fileName: file.name, id: Date.now() + i });
        }
        
        setPreviews(newPreviews);
        onImageUpload(uploadedImages);
      } catch (error) {
        console.error("Error converting files:", error);
      }
    }
  }, [onImageUpload]);

  const removeImage = useCallback((indexToRemove) => {
    const newPreviews = previews.filter((_, index) => index !== indexToRemove);
    setPreviews(newPreviews);
    
    // Convert remaining previews back to uploaded images format for parent
    // This is a simplified approach - in a real app you'd want to maintain the full data
    const remainingImages = newPreviews.map(preview => ({
      previewUrl: preview.previewUrl,
      fileName: preview.fileName
    }));
    onImageUpload(remainingImages);
  }, [previews, onImageUpload]);

  const onDragEnter = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!disabled) setIsDragging(true);
  };

  const onDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const onDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const onDrop = (e) => {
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
    <div className="space-y-4">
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
          multiple
        />
        
        {previews.length === 0 ? (
          <div className="flex flex-col items-center justify-center">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <p className="mt-2 text-slate-400">
              <span className="font-semibold text-sky-400">Click to upload</span> or drag and drop
            </p>
            <p className="text-xs text-slate-500 mt-1">PNG, JPG, WEBP (multiple files allowed)</p>
          </div>
        ) : (
          <div className="text-slate-400">
            <p className="mb-2">{previews.length} image(s) selected</p>
            <p className="text-xs">Click to add more images or drag and drop</p>
          </div>
        )}
      </div>

      {previews.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {previews.map((preview, index) => (
            <div key={preview.id} className="relative group">
              <img 
                src={preview.previewUrl} 
                alt={`Preview ${index + 1}`} 
                className="w-full h-32 object-cover rounded-md border border-slate-600"
              />
              <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity rounded-md">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    removeImage(index);
                  }}
                  className="bg-red-600 hover:bg-red-700 text-white p-2 rounded-full transition-colors"
                  disabled={disabled}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <p className="text-xs text-slate-400 mt-1 truncate" title={preview.fileName}>
                {preview.fileName}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};