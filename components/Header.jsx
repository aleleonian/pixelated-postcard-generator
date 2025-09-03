import React from 'react';

export const Header = () => {
  return (
    <header className="text-center">
      <h1 className="text-4xl sm:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-sky-400 to-cyan-300">
        Gemini Image Co-Creator
      </h1>
      <p className="mt-2 text-lg text-slate-400">
        Transform your images with the power of AI. Upload, describe, create.
      </p>
    </header>
  );
};
