import React, { useState } from 'react';
import { User } from '../types';

type AuthMode = 'login' | 'signup';

// A simple hashing function for demonstration. 
// DO NOT use this in production. Use a library like bcrypt.
const simpleHash = (s: string) => {
    let h = 0;
    for (let i = 0; i < s.length; i++) {
        h = (Math.imul(31, h) + s.charCodeAt(i)) | 0;
    }
    return h.toString();
};

const RocketIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mb-6 text-purple-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
    </svg>
);

interface AuthPageProps {
    onLogin: (user: User) => void;
    onSignUp: (user: User) => void;
}

export const AuthPage: React.FC<AuthPageProps> = ({ onLogin, onSignUp }) => {
    const [mode, setMode] = useState<AuthMode>('login');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        if (!email.trim() || !password.trim()) {
            setError("Email and password cannot be empty.");
            return;
        }

        const users: User[] = JSON.parse(localStorage.getItem('pitchcraft-users') || '[]');
        const existingUser = users.find(u => u.email === email);
        const passwordHash = simpleHash(password);

        if (mode === 'signup') {
            if (existingUser) {
                setError('A user with this email already exists.');
                return;
            }
            const newUser: User = { id: `user_${Date.now()}`, email, passwordHash };
            onSignUp(newUser);
        } else { // login mode
            if (!existingUser || existingUser.passwordHash !== passwordHash) {
                setError('Invalid email or password.');
                return;
            }
            onLogin(existingUser);
        }
    };
    
    const switchMode = () => {
        setMode(prevMode => prevMode === 'login' ? 'signup' : 'login');
        setError(null);
        setEmail('');
        setPassword('');
    }

    return (
        <div className="min-h-screen flex items-center justify-center p-4 animate-fadeIn">
            <div className="w-full max-w-4xl flex rounded-2xl shadow-2xl overflow-hidden border border-base-300/50">
                {/* Branding Panel */}
                <div className="hidden md:flex flex-col items-center justify-center w-1/2 bg-gradient-to-br from-brand-primary to-brand-secondary p-12 text-white text-center">
                    <RocketIcon />
                    <h2 className="text-3xl font-bold mb-2">PitchCraft</h2>
                    <p className="text-lg opacity-80">Your Next Big Idea Starts Here.</p>
                </div>

                {/* Form Panel */}
                <div className="w-full md:w-1/2 bg-base-200 p-8 sm:p-12">
                    <h1 className="text-3xl font-bold text-text-primary mb-2">
                        {mode === 'login' ? 'Welcome Back!' : 'Create Your Account'}
                    </h1>
                    <p className="text-text-secondary mb-8">
                        {mode === 'login' ? 'Log in to continue your journey.' : 'Let\'s get you started.'}
                    </p>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div>
                            <label htmlFor="email" className="block text-sm font-medium text-text-secondary">Email Address</label>
                            <input
                                id="email"
                                name="email"
                                type="email"
                                autoComplete="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="mt-1 block w-full px-3 py-2 bg-base-100 border border-base-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-brand-primary focus:border-brand-primary transition"
                            />
                        </div>
                        <div>
                            <label htmlFor="password"  className="block text-sm font-medium text-text-secondary">Password</label>
                            <input
                                id="password"
                                name="password"
                                type="password"
                                autoComplete={mode === 'login' ? "current-password" : "new-password"}
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="mt-1 block w-full px-3 py-2 bg-base-100 border border-base-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-brand-primary focus:border-brand-primary transition"
                            />
                        </div>
                        
                        {error && <p className="text-red-500 text-sm text-center animate-fadeIn">{error}</p>}

                        <div>
                            <button type="submit" className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-brand-primary hover:bg-brand-secondary focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-base-200 focus:ring-brand-primary transition-all transform hover:scale-105">
                                {mode === 'login' ? 'Sign In' : 'Create Account'}
                            </button>
                        </div>
                    </form>

                    <p className="mt-8 text-center text-sm text-text-secondary">
                        {mode === 'login' ? "Don't have an account?" : "Already have an account?"}
                        <button onClick={switchMode} className="font-semibold text-brand-primary hover:text-brand-secondary ml-1 focus:outline-none focus:underline">
                            {mode === 'login' ? 'Sign Up' : 'Sign In'}
                        </button>
                    </p>
                </div>
            </div>
        </div>
    );
};