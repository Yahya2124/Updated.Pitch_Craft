import React from 'react';
import { Pitch } from '../types';

interface PitchHistoryModalProps {
    pitches: Pitch[];
    onClose: () => void;
    onLoad: (pitchId: string) => void;
    onDelete: (pitchId: string) => void;
}

export const PitchHistoryModal: React.FC<PitchHistoryModalProps> = ({ pitches, onClose, onLoad, onDelete }) => {
    return (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm" onClick={onClose}>
            <div 
                className="bg-base-100 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[80vh] flex flex-col border border-base-300/50"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="p-6 border-b border-base-300 flex justify-between items-center">
                    <h2 className="text-2xl font-bold text-text-primary">My Pitches</h2>
                    <button onClick={onClose} className="p-2 rounded-full hover:bg-base-200 text-text-secondary" aria-label="Close">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                </div>
                <div className="overflow-y-auto p-6">
                    {pitches.length === 0 ? (
                        <div className="text-center py-12">
                            <p className="text-text-secondary">You haven't saved any pitches yet.</p>
                        </div>
                    ) : (
                        <ul className="space-y-4">
                            {pitches.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).map(pitch => (
                                <li key={pitch.id} className="bg-base-200 p-4 rounded-lg flex justify-between items-center transition-colors hover:bg-base-300/50">
                                    <div>
                                        <p className="font-semibold text-text-primary">{pitch.data.startupName}</p>
                                        <p className="text-sm text-text-secondary">
                                            Created on {new Date(pitch.createdAt).toLocaleDateString()}
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <button onClick={() => onLoad(pitch.id)} className="px-3 py-1 text-sm bg-brand-primary text-white rounded-md hover:bg-brand-secondary">Load</button>
                                        <button onClick={() => onDelete(pitch.id)} className="px-3 py-1 text-sm bg-red-600/20 text-red-500 rounded-md hover:bg-red-600/30">Delete</button>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </div>
        </div>
    );
};
