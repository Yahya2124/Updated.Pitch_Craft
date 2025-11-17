import React, { useState, useEffect, useRef } from 'react';
import { PitchData } from '../types';
import jsPDF from 'jspdf';

// --- Helper Functions ---
const getFileName = (startupName: string) => startupName.replace(/\s+/g, '-').toLowerCase();

const formatToPlainText = (data: PitchData): string => {
    let txt = `Startup Name: ${data.startupName}\n`;
    txt += `Tagline: ${data.tagline}\n\n`;
    
    txt += `== Elevator Pitch ==\n${data.elevatorPitch}\n\n`;
    txt += `== The Problem ==\n${data.problemStatement}\n\n`;
    txt += `== Our Solution ==\n${data.solutionStatement}\n\n`;
    txt += `== Target Audience ==\n${data.targetAudience}\n\n`;
    txt += `== Unique Value Proposition ==\n${data.uniqueValueProposition}\n\n`;
    txt += `== Website Hero Copy ==\n"${data.heroCopy}"\n\n`;

    txt += `== Branding ==\n`;
    txt += `Color Palette: ${data.colorPalette.name}\n`;
    txt += `${data.colorPalette.description}\n`;
    txt += `Hex Codes: ${data.colorPalette.hexCodes.join(', ')}\n\n`;
    
    txt += `Logo Concept: ${data.logoConcept.concept}\n`;
    txt += `${data.logoConcept.description}\n`;

    return txt;
};

const downloadFile = (content: string, filename: string, mimeType: string) => {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
};

const downloadPdf = (data: PitchData) => {
    const doc = new jsPDF();
    const margin = 15;
    const pageWidth = doc.internal.pageSize.getWidth();
    let y = 20;

    const addWrappedText = (text: string, options: { y: number, isTitle?: boolean, isQuote?: boolean }) => {
        if (options.isTitle) {
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(16);
            doc.text(text, margin, options.y);
            y = options.y + 10;
        } else {
            doc.setFont('helvetica', 'normal');
            doc.setFontSize(12);
            if (options.isQuote) {
                doc.setFont('helvetica', 'italic');
            }
            const lines = doc.splitTextToSize(text, pageWidth - margin * 2);
            doc.text(lines, margin, options.y);
            y = options.y + (lines.length * 5) + 8;
        }
    };
    
    doc.setFontSize(24).setFont('helvetica', 'bold').text(data.startupName, margin, y);
    y += 10;
    doc.setFontSize(14).setFont('helvetica', 'italic').setTextColor(100).text(`"${data.tagline}"`, margin, y);
    y += 15;
    doc.setDrawColor(200).line(margin, y, pageWidth - margin, y);
    y+= 10;

    addWrappedText("Elevator Pitch", { y, isTitle: true });
    addWrappedText(data.elevatorPitch, { y });
    
    addWrappedText("The Problem", { y, isTitle: true });
    addWrappedText(data.problemStatement, { y });
    
    addWrappedText("Our Solution", { y, isTitle: true });
    addWrappedText(data.solutionStatement, { y });

    if (y > 250) { doc.addPage(); y = 20; }

    addWrappedText("Target Audience", { y, isTitle: true });
    addWrappedText(data.targetAudience, { y });

    addWrappedText("Unique Value Proposition", { y, isTitle: true });
    addWrappedText(data.uniqueValueProposition, { y });

    addWrappedText("Website Hero Copy", { y, isTitle: true });
    addWrappedText(data.heroCopy, { y, isQuote: true });

    if (y > 250) { doc.addPage(); y = 20; }
    
    addWrappedText("Branding", { y, isTitle: true });
    doc.setFontSize(12).setFont('helvetica', 'bold').text(`Color Palette: ${data.colorPalette.name}`, margin, y);
    y += 7;
    doc.setFontSize(11).setFont('helvetica', 'italic').text(data.colorPalette.description, margin, y);
    y += 7;
    doc.setFontSize(11).setFont('helvetica', 'normal').text(`Hex Codes: ${data.colorPalette.hexCodes.join(', ')}`, margin, y);
    y += 12;

    doc.setFontSize(12).setFont('helvetica', 'bold').text(`Logo Concept: ${data.logoConcept.concept}`, margin, y);
    y += 7;
    addWrappedText(data.logoConcept.description, { y });


    doc.save(`${getFileName(data.startupName)}.pdf`);
};

const CopyIcon: React.FC<{ copied: boolean }> = ({ copied }) => (
    copied ? 
    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg> :
    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
);

const useCopyToClipboard = (text: string) => {
    const [copied, setCopied] = useState(false);
    
    const copy = () => {
        navigator.clipboard.writeText(text).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        });
    };

    return { copied, copy };
};

const CopyButton: React.FC<{ text: string }> = ({ text }) => {
    const { copied, copy } = useCopyToClipboard(text);
    return (
        <button onClick={copy} className="absolute top-4 right-4 bg-base-300/50 hover:bg-base-300 p-2 rounded-full transition-all text-text-secondary hover:text-white" aria-label="Copy to clipboard">
           <CopyIcon copied={copied} />
        </button>
    );
};

const OutputCard: React.FC<{ title: string; children: React.ReactNode; icon: React.ReactNode; copyText?: string }> = ({ title, children, icon, copyText }) => (
    <div className="bg-base-200 rounded-xl shadow-lg overflow-hidden transform hover:-translate-y-1 transition-transform duration-300 relative border border-base-300/50">
        <div className="p-6">
            <div className="flex items-center gap-3 mb-4">
                <div className="flex-shrink-0 bg-base-300 p-2 rounded-full">
                    {icon}
                </div>
                <h3 className="text-xl font-bold text-text-primary">{title}</h3>
            </div>
            <div className="text-text-secondary space-y-2 prose-sm prose-p:my-1 prose-headings:my-2 dark:prose-invert">{children}</div>
        </div>
        {copyText && <CopyButton text={copyText} />}
    </div>
);

const Icons = {
    Name: () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-brand-secondary" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 2a1 1 0 00-1 1v1a1 1 0 002 0V3a1 1 0 00-1-1zM4 4h3a3 3 0 006 0h3a2 2 0 012 2v9a2 2 0 01-2 2H4a2 2 0 01-2-2V6a2 2 0 012-2zm3.5 7.5a1 1 0 000-2h-1a1 1 0 100 2h1z" clipRule="evenodd" /></svg>,
    Tagline: () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-brand-secondary" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M9.243 3.03a1 1 0 01.727 1.213L9.53 6h2.94l.56-2.243a1 1 0 111.94.486L14.53 6H17a1 1 0 110 2h-2.97l-1 4H15a1 1 0 110 2h-2.47l-.56 2.242a1 1 0 11-1.94-.485L10.47 14H7.53l-.56 2.242a1 1 0 11-1.94-.485L5.47 14H3a1 1 0 110-2h2.97l1-4H5a1 1 0 110-2h2.47l.56-2.243a1 1 0 011.213-.727zM9.03 8l-1 4h2.938l1-4H9.03z" clipRule="evenodd" /></svg>,
    Pitch: () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-brand-secondary" viewBox="0 0 20 20" fill="currentColor"><path d="M10 2a6 6 0 00-6 6v3.586l-.707.707A1 1 0 004 14h12a1 1 0 00.707-1.707L16 11.586V8a6 6 0 00-6-6zM10 18a3 3 0 01-3-3h6a3 3 0 01-3 3z" /></svg>,
    Audience: () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-brand-secondary" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>,
    UVP: () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-brand-secondary" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" /></svg>,
    Branding: () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-brand-secondary" viewBox="0 0 20 20" fill="currentColor"><path d="M17.414 2.586a2 2 0 00-2.828 0L7 10.172V13h2.828l7.586-7.586a2 2 0 000-2.828z" /><path fillRule="evenodd" d="M2 6a2 2 0 012-2h4a1 1 0 010 2H4v10h10v-4a1 1 0 112 0v4a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" clipRule="evenodd" /></svg>,
    Error: () => <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>,
    Idea: () => <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-base-300" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg>,
    Regenerate: () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h5M20 12A8 8 0 1013 5.23M20 5l-5 5" /></svg>,
    Export: () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>,
    Save: () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" /></svg>
};

const SkeletonLoader = () => (
    <div className="animate-pulse">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="md:col-span-2 lg:col-span-3 bg-base-200 h-36 rounded-xl"></div>
            {[...Array(8)].map((_, i) => (
                <div key={i} className={`bg-base-200 h-48 rounded-xl ${i > 4 ? 'lg:col-span-1' : ''} ${i === 6 ? 'lg:col-span-2' : ''}`}></div>
            ))}
        </div>
    </div>
);

interface PitchOutputProps {
    data: PitchData | null;
    isLoading: boolean;
    error: string | null;
    onRegenerate: () => void;
    onSave: () => void;
    isSaved: boolean;
}

export const PitchOutput: React.FC<PitchOutputProps> = ({ data, isLoading, error, onRegenerate, onSave, isSaved }) => {
    const [show, setShow] = useState(false);
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (data) {
            setShow(true);
        } else {
            setShow(false);
        }
    }, [data]);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsDropdownOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    if (isLoading) return <SkeletonLoader />;

    if (error) {
        return (
            <div className="text-center py-8">
                <div className="bg-red-500/10 border border-red-500/30 text-red-500 dark:text-red-300 px-6 py-8 rounded-lg max-w-2xl mx-auto flex flex-col items-center gap-4" role="alert">
                    <Icons.Error />
                    <strong className="font-bold text-lg">An Error Occurred</strong>
                    <span className="block">{error}</span>
                </div>
            </div>
        );
    }

    if (!data) {
        return (
            <div className="text-center py-8">
                <div className="bg-base-200 border border-dashed border-base-300 rounded-lg p-12 max-w-2xl mx-auto flex flex-col items-center gap-4">
                    <Icons.Idea />
                    <h2 className="text-2xl font-bold">Your AI-Generated Pitch Will Appear Here</h2>
                    <p className="text-text-secondary">Fill out your idea, choose a tone, and let the magic happen!</p>
                </div>
            </div>
        );
    }
    
    const fileName = getFileName(data.startupName);

    return (
        <div className={`transition-opacity duration-1000 ${show ? 'opacity-100' : 'opacity-0'}`}>
            <div className="flex flex-wrap gap-4 justify-center mb-8">
                 <button
                    onClick={onSave}
                    disabled={isSaved}
                    className="inline-flex items-center justify-center px-6 py-2 text-sm font-semibold text-white bg-green-600 rounded-lg shadow-lg hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-base-100 focus:ring-green-500 transition-all duration-300 disabled:bg-base-300 disabled:text-text-secondary disabled:cursor-not-allowed"
                >
                    <Icons.Save />
                    {isSaved ? 'Saved' : 'Save Pitch'}
                </button>
                <button
                    onClick={onRegenerate}
                    className="inline-flex items-center justify-center px-6 py-2 text-sm font-semibold text-text-primary bg-base-200 rounded-lg shadow-sm hover:bg-base-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-base-100 focus:ring-brand-primary transition-all duration-300"
                >
                    <Icons.Regenerate />
                    Regenerate Pitch
                </button>
                <div className="relative" ref={dropdownRef}>
                    <button
                        onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                        className="inline-flex items-center justify-center px-6 py-2 text-sm font-semibold text-white bg-brand-primary rounded-lg shadow-lg hover:bg-brand-secondary focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-base-100 focus:ring-brand-primary transition-all duration-300"
                    >
                        <Icons.Export />
                        Export Pitch
                        <svg className={`w-4 h-4 ml-2 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                    </button>
                    {isDropdownOpen && (
                        <div className="absolute z-10 mt-2 w-48 bg-base-100 rounded-md shadow-lg border border-base-300 right-0">
                            <ul className="py-1">
                                <li><button onClick={() => downloadPdf(data)} className="w-full text-left px-4 py-2 text-sm text-text-primary hover:bg-base-200">Export as PDF</button></li>
                                <li><button onClick={() => downloadFile(formatToPlainText(data), `${fileName}.txt`, 'text/plain')} className="w-full text-left px-4 py-2 text-sm text-text-primary hover:bg-base-200">Export as Plain Text</button></li>
                            </ul>
                        </div>
                    )}
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                
                <div className="md:col-span-2 lg:col-span-3 bg-gradient-to-br from-brand-primary to-brand-secondary text-white p-8 rounded-xl shadow-2xl relative">
                    <h2 className="text-4xl font-extrabold">{data.startupName}</h2>
                    <p className="text-2xl mt-2 opacity-90">"{data.tagline}"</p>
                    <CopyButton text={`Name: ${data.startupName}\nTagline: ${data.tagline}`} />
                </div>

                <OutputCard title="Elevator Pitch" icon={<Icons.Pitch />} copyText={data.elevatorPitch}>
                    <p>{data.elevatorPitch}</p>
                </OutputCard>
                
                <OutputCard title="The Problem" icon={<Icons.Pitch />}>
                    <p>{data.problemStatement}</p>
                </OutputCard>
                
                <OutputCard title="Our Solution" icon={<Icons.Pitch />}>
                    <p>{data.solutionStatement}</p>
                </OutputCard>

                <OutputCard title="Target Audience" icon={<Icons.Audience />}>
                    <p>{data.targetAudience}</p>
                </OutputCard>

                <OutputCard title="Unique Value Proposition" icon={<Icons.UVP />}>
                    <p>{data.uniqueValueProposition}</p>
                </OutputCard>

                <OutputCard title="Website Hero Copy" icon={<Icons.Name />} copyText={data.heroCopy}>
                    <p className="font-semibold text-lg">"{data.heroCopy}"</p>
                </OutputCard>

                <div className="lg:col-span-2">
                    <OutputCard title="Branding: Color Palette" icon={<Icons.Branding />}>
                        <h4 className="font-semibold text-text-primary">{data.colorPalette.name}</h4>
                        <p className="text-sm italic mb-4">{data.colorPalette.description}</p>
                        <div className="flex flex-wrap gap-4">
                            {data.colorPalette.hexCodes.map(code => (
                                <div key={code} className="flex items-center gap-2">
                                    <div className="w-8 h-8 rounded-full border-2 border-base-300 shadow-md" style={{ backgroundColor: code }}></div>
                                    <span className="font-mono text-sm">{code}</span>
                                </div>
                            ))}
                        </div>
                    </OutputCard>
                </div>

                <OutputCard title="Branding: Logo Concept" icon={<Icons.Branding />}>
                    <h4 className="font-semibold text-text-primary">{data.logoConcept.concept}</h4>
                    <p>{data.logoConcept.description}</p>
                </OutputCard>

            </div>
        </div>
    );
};
