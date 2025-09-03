import React from 'react';

export const ResultDisplay = ({ result, onTryAgain }) => {
  return (
    <div className="w-full flex flex-col items-center space-y-4 animate-fade-in">
      <img src={result.image} alt="Generated result" className="max-w-full max-h-[400px] object-contain rounded-lg shadow-2xl shadow-black/50" />
      {result.text && (
        <p className="text-center text-slate-400 italic bg-slate-800 p-3 rounded-md border border-slate-700">
          "{result.text}"
        </p>
      )}
      <div className="flex space-x-4 pt-2">
        <a 
            href={result.image} 
            download="gemini-creation.png"
            className="flex items-center gap-2 bg-green-600 hover:bg-green-500 text-white font-bold py-2 px-4 rounded-lg transition-all duration-300 transform hover:scale-105"
        >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            Download
        </a>
        <button
            onClick={onTryAgain}
            className="flex items-center gap-2 bg-slate-600 hover:bg-slate-500 text-white font-bold py-2 px-4 rounded-lg transition-all duration-300 transform hover:scale-105"
        >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h5M20 20v-5h-5" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 9a9 9 0 0114.65-4.65l1.35 1.35" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 15a9 9 0 01-14.65 4.65l-1.35-1.35" />
            </svg>
            Try Again
        </button>
      </div>
    </div>
  );
};
