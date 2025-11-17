import React from 'react';

export const Footer: React.FC = () => {
    return (
        <footer className="py-8 text-center border-t border-base-300/50 mt-12">
            <div className="container mx-auto px-4 space-y-2 text-sm text-text-secondary">
                <p>
                    <strong>Disclaimer:</strong> AI-generated content is for idea generation only — not final business or legal advice.
                </p>
                 <p className="italic">
                    "Yeh AI sirf samajhne ke liye hai, business advice ke liye nahi."
                </p>
                <p className="italic">
                    "AI sirf madad ke liye hai, final faisla aapka apna hai."
                </p>
                <p className="text-xs text-gray-500 mt-4">
                    Made with ❤️ and the Gemini API.
                </p>
            </div>
        </footer>
    );
};
