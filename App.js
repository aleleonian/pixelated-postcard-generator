import React, { useState, useCallback } from 'react';
import { ImageUpload } from './components/ImageUpload.tsx';
import { PromptInput } from './components/PromptInput.tsx';
import { ResultDisplay } from './components/ResultDisplay.tsx';
import { Loader } from './components/Loader.tsx';
import { Header } from './components/Header.tsx';
import { editImageWithGemini } from './services/geminiService.ts';

const App = () => {
  const [uploadedImage, setUploadedImage] = useState(null);
  const [prompt, setPrompt] = useState('');
  const [result, setResult] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleImageUpload = useCallback((image) => {
    setUploadedImage(image);
    setResult(null); // Clear previous result when a new image is uploaded
    setError(null);
  }, []);

  const handleSubmit = async () => {
    if (!uploadedImage || !prompt.trim()) {
      setError('Please upload an image and provide a prompt.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      // Now this calls our backend via the service
      const response = await editImageWithGemini(prompt, uploadedImage.base64, uploadedImage.mimeType);
      setResult(response);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleTryAgain = () => {
    setResult(null);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-slate-900 font-sans text-slate-200 flex flex-col items-center p-4 sm:p-6 lg:p-8">
      <div className="w-full max-w-7xl">
        <Header />
        <main className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="flex flex-col space-y-6">
            <h2 className="text-2xl font-bold text-sky-400">1. Your Canvas</h2>
            <ImageUpload onImageUpload={handleImageUpload} disabled={isLoading} />
            <h2 className="text-2xl font-bold text-sky-400 pt-2">2. Your Magic Words</h2>
            <PromptInput value={prompt} onChange={setPrompt} disabled={isLoading} />
            <button
              onClick={handleSubmit}
              disabled={isLoading || !uploadedImage || !prompt.trim()}
              className="w-full flex justify-center items-center gap-2 bg-sky-600 hover:bg-sky-500 disabled:bg-slate-700 disabled:text-slate-500 disabled:cursor-not-allowed text-white font-bold py-3 px-4 rounded-lg transition-all duration-300 transform hover:scale-105 shadow-lg shadow-sky-900/50"
            >
              {isLoading ? (
                <>
                  <Loader />
                  <span>Creating...</span>
                </>
              ) : (
                <>
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                  </svg>
                  <span>Generate Masterpiece</span>
                </>
              )}
            </button>
          </div>
          <div className="flex flex-col space-y-6">
             <h2 className="text-2xl font-bold text-cyan-400">3. The Result</h2>
              <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-4 min-h-[400px] flex items-center justify-center">
                 {isLoading ? (
                    <div className="flex flex-col items-center text-center">
                        <Loader size="lg" />
                        <p className="mt-4 text-slate-400 animate-pulse">The AI is painting your vision... please wait.</p>
                    </div>
                 ) : error ? (
                    <div className="text-center text-red-400 p-4 bg-red-900/20 rounded-lg">
                        <h3 className="font-bold text-lg mb-2">Oops! Something went wrong.</h3>
                        <p className="text-sm">{error}</p>
                    </div>
                 ) : result ? (
                    <ResultDisplay result={result} onTryAgain={handleTryAgain} />
                 ) : (
                    <div className="text-center text-slate-500">
                      <p>Your generated image will appear here.</p>
                    </div>
                 )}
              </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;
