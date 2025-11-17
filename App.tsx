import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { PitchInput } from './components/PitchInput';
import { PitchOutput } from './components/PitchOutput';
import { Footer } from './components/Footer';
import { Pitch, PitchData, User } from './types';
import { generatePitch, GenerationOptions } from './services/geminiService';
import { AuthPage } from './components/AuthPage';
import { PitchHistoryModal } from './components/PitchHistoryModal';

type Theme = 'light' | 'dark';

// --- LocalStorage Utilities ---
const getStoredUsers = (): User[] => JSON.parse(localStorage.getItem('pitchcraft-users') || '[]');
const getStoredPitches = (): Pitch[] => JSON.parse(localStorage.getItem('pitchcraft-pitches') || '[]');
const getStoredSession = (): User | null => JSON.parse(localStorage.getItem('pitchcraft-session') || 'null');

const App: React.FC = () => {
    const [currentUser, setCurrentUser] = useState<User | null>(null);
    const [currentPitch, setCurrentPitch] = useState<Pitch | null>(null);
    const [userPitches, setUserPitches] = useState<Pitch[]>([]);
    
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [theme, setTheme] = useState<Theme>('dark');
    const [isHistoryVisible, setIsHistoryVisible] = useState(false);

    // --- Effects for Initialization and Persistence ---
    useEffect(() => {
        // Apply theme from localStorage on initial load
        const savedTheme = localStorage.getItem('pitchcraft-theme') as Theme;
        const initialTheme = savedTheme || 'dark';
        setTheme(initialTheme);
        document.documentElement.classList.toggle('dark', initialTheme === 'dark');

        // Check for active session
        const sessionUser = getStoredSession();
        if (sessionUser) {
            setCurrentUser(sessionUser);
        }
    }, []);

    useEffect(() => {
        // Load user's pitches when they log in
        if (currentUser) {
            const allPitches = getStoredPitches();
            setUserPitches(allPitches.filter(p => p.userId === currentUser.id));
        } else {
            setUserPitches([]);
        }
    }, [currentUser]);

    // --- Handlers ---
    const toggleTheme = () => {
        const newTheme = theme === 'light' ? 'dark' : 'light';
        setTheme(newTheme);
        localStorage.setItem('pitchcraft-theme', newTheme);
        document.documentElement.classList.toggle('dark', newTheme === 'dark');
    };

    const handleGeneratePitch = async (options: GenerationOptions) => {
        setIsLoading(true);
        setError(null);
        setCurrentPitch(null);
        try {
            const data = await generatePitch(options);
            const newPitch: Pitch = {
                id: `pitch_${Date.now()}`,
                userId: currentUser!.id,
                createdAt: new Date().toISOString(),
                data,
                generationOptions: options,
            };
            setCurrentPitch(newPitch);
        } catch (err) {
            if (err instanceof Error) {
                setError(err.message);
            } else {
                setError('An unexpected error occurred.');
            }
        } finally {
            setIsLoading(false);
        }
    };
    
    const handleRegenerate = () => {
        if(currentPitch) {
            handleGeneratePitch(currentPitch.generationOptions);
        }
    };

    const handleSavePitch = () => {
        if (currentPitch && !userPitches.find(p => p.id === currentPitch.id)) {
            const allPitches = getStoredPitches();
            const updatedPitches = [...allPitches, currentPitch];
            localStorage.setItem('pitchcraft-pitches', JSON.stringify(updatedPitches));
            setUserPitches(prev => [...prev, currentPitch]);
        }
    };

    const handleLoadPitch = (pitchId: string) => {
        const pitchToLoad = userPitches.find(p => p.id === pitchId);
        if (pitchToLoad) {
            setCurrentPitch(pitchToLoad);
            setIsHistoryVisible(false);
        }
    };
    
    const handleDeletePitch = (pitchId: string) => {
        const allPitches = getStoredPitches();
        const updatedPitches = allPitches.filter(p => p.id !== pitchId);
        localStorage.setItem('pitchcraft-pitches', JSON.stringify(updatedPitches));
        setUserPitches(prev => prev.filter(p => p.id !== pitchId));
    };

    // --- Auth Handlers ---
    const handleSignUp = (user: User) => {
        const users = getStoredUsers();
        users.push(user);
        localStorage.setItem('pitchcraft-users', JSON.stringify(users));
        localStorage.setItem('pitchcraft-session', JSON.stringify(user));
        setCurrentUser(user);
    };

    const handleLogin = (user: User) => {
        localStorage.setItem('pitchcraft-session', JSON.stringify(user));
        setCurrentUser(user);
    };

    const handleLogout = () => {
        localStorage.removeItem('pitchcraft-session');
        setCurrentUser(null);
        setCurrentPitch(null);
        setError(null);
    };

    // --- Render Logic ---
    if (!currentUser) {
        return <AuthPage onLogin={handleLogin} onSignUp={handleSignUp} />;
    }

    const isCurrentPitchSaved = currentPitch ? userPitches.some(p => p.id === currentPitch.id) : false;

    return (
        <>
            <div className="min-h-screen flex flex-col font-sans">
                <Header 
                    theme={theme} 
                    toggleTheme={toggleTheme} 
                    user={currentUser} 
                    onLogout={handleLogout}
                    onShowHistory={() => setIsHistoryVisible(true)}
                />
                <main className="flex-grow container mx-auto px-4 max-w-5xl">
                    <PitchInput onGenerate={handleGeneratePitch} isLoading={isLoading} />
                    <div className={`w-full border-b border-base-300 my-8 sm:my-12 transition-opacity duration-500 ${isLoading || currentPitch || error ? 'opacity-100' : 'opacity-0'}`}></div>
                    <PitchOutput 
                        data={currentPitch?.data || null} 
                        isLoading={isLoading} 
                        error={error} 
                        onRegenerate={handleRegenerate}
                        onSave={handleSavePitch}
                        isSaved={isCurrentPitchSaved}
                    />
                </main>
                <Footer />
            </div>
            {isHistoryVisible && (
                <PitchHistoryModal 
                    pitches={userPitches}
                    onClose={() => setIsHistoryVisible(false)}
                    onLoad={handleLoadPitch}
                    onDelete={handleDeletePitch}
                />
            )}
        </>
    );
};

export default App;
