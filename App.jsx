import React, { useState, useCallback } from 'react';
import { ImageUpload } from './components/ImageUpload.jsx';
import { PromptInput } from './components/PromptInput.jsx';
import { ResultDisplay } from './components/ResultDisplay.jsx';
import { Loader } from './components/Loader.jsx';
import { Header } from './components/Header.jsx';
import { editImagesWithGemini } from './services/geminiService.js';

const App = () => {
  const [uploadedImages, setUploadedImages] = useState([]);
  const [prompt, setPrompt] = useState('');
  const [results, setResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleImageUpload = useCallback((images) => {
    setUploadedImages(images);
    setResults([]); // Clear previous results when new images are uploaded
    setError(null);
  }, []);

  const handleSubmit = async () => {
    if (!uploadedImages.length || !prompt.trim()) {
      setError('Please upload at least one image and provide a prompt.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setResults([]);

    try {
      const response = await editImagesWithGemini(prompt, uploadedImages);
      setResults(response.results || []);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleTryAgain = () => {
    setResults([]);
    setError(null);
  };

  const hasImages = uploadedImages.length > 0;
  const imageCount = uploadedImages.length;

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
              disabled={isLoading || !hasImages || !prompt.trim()}
              className="w-full flex justify-center items-center gap-2 bg-sky-600 hover:bg-sky-500 disabled:bg-slate-700 disabled:text-slate-500 disabled:cursor-not-allowed text-white font-bold py-3 px-4 rounded-lg transition-all duration-300 transform hover:scale-105 shadow-lg shadow-sky-900/50"
            >
              {isLoading ? (
                <>
                  <Loader />
                  <span>Creating {imageCount > 1 ? `${imageCount} masterpieces` : 'masterpiece'}...</span>
                </>
              ) : (
                <>
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                  </svg>
                  <span>Generate {imageCount > 1 ? 'Masterpieces' : 'Masterpiece'}</span>
                </>
              )}
            </button>
          </div>
          <div className="flex flex-col space-y-6">
             <h2 className="text-2xl font-bold text-cyan-400">
               3. The Result{results.length > 1 ? 's' : ''}
             </h2>
              <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-4 min-h-[400px] flex items-center justify-center">
                 {isLoading ? (
                    <div className="flex flex-col items-center text-center">
                        <Loader size="lg" />
                        <p className="mt-4 text-slate-400 animate-pulse">
                          The AI is painting your vision{imageCount > 1 ? 's' : ''}... please wait.
                        </p>
                        {imageCount > 1 && (
                          <p className="mt-2 text-slate-500 text-sm">
                            Processing {imageCount} images
                          </p>
                        )}
                    </div>
                 ) : error ? (
                    <div className="text-center text-red-400 p-4 bg-red-900/20 rounded-lg">
                        <h3 className="font-bold text-lg mb-2">Oops! Something went wrong.</h3>
                        <p className="text-sm">{error}</p>
                    </div>
                 ) : results.length > 0 ? (
                    <div className="w-full space-y-6">
                      {results.length === 1 ? (
                        <ResultDisplay result={results[0]} onTryAgain={handleTryAgain} />
                      ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          {results.map((result, index) => (
                            <div key={index} className="space-y-2">
                              <h4 className="text-sm font-medium text-slate-300">
                                Result {index + 1}
                                {result.fileName && (
                                  <span className="ml-2 text-xs text-slate-500">
                                    ({result.fileName})
                                  </span>
                                )}
                              </h4>
                              <ResultDisplay result={result} onTryAgain={handleTryAgain} />
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                 ) : (
                    <div className="text-center text-slate-500">
                      <p>Your generated image{imageCount > 1 ? 's' : ''} will appear here.</p>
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