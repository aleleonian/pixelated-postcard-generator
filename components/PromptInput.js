import React from 'react';

export const PromptInput = ({ value, onChange, disabled }) => {
  return (
    <textarea
      value={value}
      onChange={(e) => onChange(e.target.value)}
      disabled={disabled}
      placeholder="e.g., 'Add a majestic castle in the background' or 'Turn the cat into an astronaut'"
      className="w-full h-32 p-3 bg-slate-800 border-2 border-slate-700 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-colors duration-300 resize-none disabled:opacity-50 disabled:cursor-not-allowed"
    />
  );
};
