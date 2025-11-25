import React, { useState } from 'react';
import { Wand2, Loader2, Palette } from 'lucide-react';
import { Theme } from '../types';
import { generateThemeFromPrompt } from '../services/geminiService';

interface ThemeGeneratorProps {
  onThemeGenerated: (theme: Theme) => void;
  currentTheme: Theme;
}

const ThemeGenerator: React.FC<ThemeGeneratorProps> = ({ onThemeGenerated, currentTheme }) => {
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;

    // Check for API key existence implicitly via the service call or UI hint
    // We assume the service handles the env check, but we can give a user-friendly error if we know it's missing locally?
    // The service throws if missing.

    setLoading(true);
    setError(null);

    try {
      const theme = await generateThemeFromPrompt(prompt);
      onThemeGenerated(theme);
      setPrompt('');
    } catch (err: any) {
      setError("Couldn't generate theme. Make sure API_KEY is set or try a different prompt.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-[500px] mt-6 p-4 rounded-xl border border-white/10 bg-white/5 backdrop-blur-sm">
      <div className="flex items-center gap-2 mb-3" style={{ color: currentTheme.textColor }}>
        <Palette className="w-5 h-5" />
        <h3 className="font-semibold text-lg">AI Theme Designer</h3>
      </div>
      
      <form onSubmit={handleGenerate} className="flex gap-2">
        <input
          type="text"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="e.g., 'Cyberpunk Neon', 'Candy Land', 'Forest'"
          className="flex-1 px-4 py-2 rounded-lg bg-black/20 border border-white/10 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-opacity-50 transition-all"
          style={{ '--tw-ring-color': currentTheme.snakeColor } as React.CSSProperties & Record<string, any>}
          disabled={loading}
        />
        <button
          type="submit"
          disabled={loading || !prompt.trim()}
          className="px-4 py-2 rounded-lg font-medium text-white shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          style={{ backgroundColor: currentTheme.snakeColor }}
        >
          {loading ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : (
            <Wand2 className="w-5 h-5" />
          )}
          <span className="hidden sm:inline">Generate</span>
        </button>
      </form>
      
      {error && (
        <p className="text-red-400 text-sm mt-2">{error}</p>
      )}
      
      <p className="text-xs mt-2 opacity-60" style={{ color: currentTheme.textColor }}>
        Powered by Google Gemini 2.5 Flash. Describe any style you want!
      </p>
    </div>
  );
};

export default ThemeGenerator;