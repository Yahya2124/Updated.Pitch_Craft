import React, { useState } from 'react';
import { GenerationOptions } from '../services/geminiService';

interface PitchInputProps {
    onGenerate: (options: GenerationOptions) => void;
    isLoading: boolean;
}
type Tone = 'Professional' | 'Creative';

const WandIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
  </svg>
);

const examples = [
    "An app that connects students with industry mentors.",
    "A subscription box for eco-friendly home products.",
    "A platform for local artists to sell their work.",
    "AI-powered tool to summarize long research papers."
];

const industries = ["Tech/SaaS", "E-commerce", "Healthcare", "Education", "Finance", "Entertainment", "Food & Beverage", "Other"];

export const PitchInput: React.FC<PitchInputProps> = ({ onGenerate, isLoading }) => {
    const [idea, setIdea] = useState('');
    const [tone, setTone] = useState<Tone>('Professional');
    const [industry, setIndustry] = useState('');
    const [customAudience, setCustomAudience] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (idea.trim()) {
            onGenerate({idea, tone, industry, customAudience});
        }
    };

    const handleExampleClick = (example: string) => {
        setIdea(example);
    };
    
    const handleClear = () => {
        setIdea('');
    };

    return (
        <div className="py-8 sm:py-12">
            <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                    <label htmlFor="startup-idea" className="block text-lg font-medium text-text-secondary">
                        1. Describe your startup idea...
                    </label>
                    <div className="relative">
                        <textarea
                            id="startup-idea"
                            rows={5}
                            className="w-full p-4 bg-base-200 border border-base-300 rounded-lg focus:ring-2 focus:ring-brand-primary focus:border-brand-primary transition duration-200 resize-none placeholder:text-text-secondary/50"
                            placeholder="e.g., 'An app that connects students with industry mentors for career guidance and projects.'"
                            value={idea}
                            onChange={(e) => setIdea(e.target.value)}
                            disabled={isLoading}
                            aria-label="Startup idea input"
                        />
                        {idea && (
                            <button type="button" onClick={handleClear} className="absolute top-3 right-3 text-text-secondary/50 hover:text-text-primary" aria-label="Clear input">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                            </button>
                        )}
                    </div>
                     <div className="pt-1">
                        <p className="text-sm text-text-secondary/80 mb-2">Need inspiration? Try one of these:</p>
                        <div className="flex flex-wrap gap-2">
                            {examples.map((ex, index) => (
                                <button key={index} type="button" onClick={() => handleExampleClick(ex)} className="text-xs bg-base-200 hover:bg-brand-primary hover:text-white px-3 py-1 rounded-full transition-colors duration-200">
                                    {ex}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                     <div>
                        <label htmlFor="industry" className="block text-lg font-medium text-text-secondary mb-3">
                            2. Select an Industry
                        </label>
                        <select
                            id="industry"
                            value={industry}
                            onChange={(e) => setIndustry(e.target.value)}
                            disabled={isLoading}
                            className="w-full p-4 bg-base-200 border border-base-300 rounded-lg focus:ring-2 focus:ring-brand-primary focus:border-brand-primary transition duration-200"
                        >
                            <option value="">Select an industry (optional)</option>
                            {industries.map(ind => <option key={ind} value={ind}>{ind}</option>)}
                        </select>
                    </div>
                    <div>
                        <label htmlFor="audience" className="block text-lg font-medium text-text-secondary mb-3">
                           3. Define Target Audience
                        </label>
                        <input
                            type="text"
                            id="audience"
                            value={customAudience}
                            onChange={(e) => setCustomAudience(e.target.value)}
                            disabled={isLoading}
                            placeholder="e.g., 'University students' (optional)"
                            className="w-full p-4 bg-base-200 border border-base-300 rounded-lg focus:ring-2 focus:ring-brand-primary focus:border-brand-primary transition duration-200 placeholder:text-text-secondary/50"
                        />
                    </div>
                </div>

                <div>
                    <label className="block text-lg font-medium text-text-secondary mb-3">
                        4. Choose a tone...
                    </label>
                    <div className="grid grid-cols-2 gap-4">
                        {(['Professional', 'Creative'] as Tone[]).map((t) => (
                            <button
                                key={t}
                                type="button"
                                onClick={() => setTone(t)}
                                className={`p-4 rounded-lg border-2 text-center transition-all duration-200 ${tone === t ? 'bg-brand-primary text-white border-brand-secondary ring-2 ring-brand-secondary' : 'bg-base-200 border-base-300 hover:border-brand-primary'}`}
                                disabled={isLoading}
                                aria-pressed={tone === t}
                            >
                                <span className="font-semibold">{t}</span>
                            </button>
                        ))}
                    </div>
                </div>

                <div className="pt-4 text-center">
                    <button
                        type="submit"
                        disabled={isLoading || !idea.trim()}
                        className="inline-flex items-center justify-center px-8 py-3 text-base font-semibold text-white bg-brand-primary rounded-lg shadow-lg hover:bg-brand-secondary focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-base-100 focus:ring-brand-primary transition-all duration-300 transform hover:scale-105 disabled:bg-base-300 disabled:text-text-secondary/50 disabled:cursor-not-allowed disabled:scale-100"
                    >
                        {isLoading ? (
                            <>
                                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                Generating Pitch...
                            </>
                        ) : (
                            <>
                                <WandIcon />
                                Generate Pitch
                            </>
                        )}
                    </button>
                </div>
            </form>
        </div>
    );
};