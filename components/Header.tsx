import React from 'react';
import { User } from '../types';

const RocketIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-brand-secondary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
    </svg>
);

const SunIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
);

const MoonIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" /></svg>
);

const HistoryIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
);

interface HeaderProps {
    theme: 'light' | 'dark';
    toggleTheme: () => void;
    user: User | null;
    onLogout: () => void;
    onShowHistory: () => void;
}

export const Header: React.FC<HeaderProps> = ({ theme, toggleTheme, user, onLogout, onShowHistory }) => {
    return (
        <header className="py-6 sm:py-8 text-center relative">
            <div className="absolute top-4 right-4 flex items-center gap-2">
                {user && (
                    <>
                         <button 
                            onClick={onShowHistory}
                            className="p-2 rounded-full bg-base-200 hover:bg-base-300 text-text-secondary hover:text-text-primary transition-colors duration-200"
                            aria-label="Show pitch history"
                        >
                            <HistoryIcon />
                        </button>
                        <button 
                            onClick={onLogout}
                            className="px-4 py-2 text-sm rounded-full bg-base-200 hover:bg-base-300 text-text-secondary hover:text-text-primary transition-colors duration-200"
                            aria-label="Logout"
                        >
                            Logout
                        </button>
                    </>
                )}
                <button 
                    onClick={toggleTheme}
                    className="p-2 rounded-full bg-base-200 hover:bg-base-300 text-text-secondary hover:text-text-primary transition-colors duration-200"
                    aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
                >
                    {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
                </button>
            </div>
            <div className="flex items-center justify-center gap-3 mb-2">
                <RocketIcon />
                <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight bg-gradient-to-r from-brand-primary via-brand-secondary to-purple-400 text-transparent bg-clip-text">
                    PitchCraft
                </h1>
            </div>
            <p className="text-lg sm:text-xl text-text-secondary">
                 {user ? `Welcome, ${user.email}` : "Tumhara AI Startup Partner"}
            </p>
        </header>
    );
};
