'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Canvas, Note } from '@/lib/types';
import { CanvasBox } from '@/components/canvas/CanvasBox';
import { 
    Users, 
    Zap, 
    Gift, 
    Heart, 
    UserPlus, 
    Layers, 
    Truck, 
    Wallet, 
    DollarSign,
    Save,
    Download,
    ChevronLeft,
    Share2,
    Presentation
} from 'lucide-react';
import { addNoteToSection, updateNoteInSection, deleteNoteFromSection } from '@/lib/strategyzer/canvas-utils';
import dynamic from 'next/dynamic';
import { CanvasPDF } from '@/components/canvas/CanvasPDF';
import { getCanvasAiPrompt } from '@/lib/ai/prompts';

const PDFDownloadLink = dynamic(
    () => import('@react-pdf/renderer').then((mod) => mod.PDFDownloadLink),
    { ssr: false }
);

export default function CanvasEditor() {
    const params = useParams();
    const router = useRouter();
    const [canvas, setCanvas] = useState<Canvas | null>(null);
    const [saving, setSaving] = useState(false);
    const [isClient, setIsClient] = useState(false);

    useEffect(() => {
        setIsClient(true);
        const saved = localStorage.getItem('strategyzer_canvases');
        if (saved) {
            const canvases = JSON.parse(saved);
            const found = canvases.find((c: Canvas) => c.id === params.id);
            if (found) {
                setCanvas(found);
            } else {
                router.push('/');
            }
        }
    }, [params.id, router]);

    const saveCanvas = (updatedCanvas: Canvas) => {
        setSaving(true);
        const saved = localStorage.getItem('strategyzer_canvases');
        const canvases = saved ? JSON.parse(saved) : [];
        const index = canvases.findIndex((c: Canvas) => c.id === updatedCanvas.id);
        
        if (index !== -1) {
            canvases[index] = updatedCanvas;
        } else {
            canvases.push(updatedCanvas);
        }
        
        localStorage.setItem('strategyzer_canvases', JSON.stringify(canvases));
        setTimeout(() => setSaving(false), 500);
    };

    const handleAddNote = (section: keyof Canvas['sections'], content: string) => {
        if (!canvas) return;
        const updated = addNoteToSection(canvas, section, content);
        setCanvas(updated);
        saveCanvas(updated);
    };

    const handleUpdateNote = (section: keyof Canvas['sections'], noteId: string, updates: Partial<Note>) => {
        if (!canvas) return;
        const updated = updateNoteInSection(canvas, section, noteId, updates);
        setCanvas(updated);
        saveCanvas(updated);
    };

    const handleDeleteNote = (section: keyof Canvas['sections'], noteId: string) => {
        if (!canvas) return;
        const updated = deleteNoteFromSection(canvas, section, noteId);
        setCanvas(updated);
        saveCanvas(updated);
    };

    const handleAiSuggest = async (section: keyof Canvas['sections'], title: string) => {
        if (!canvas) return;
        
        try {
            const prompt = getCanvasAiPrompt(title, canvas.name, canvas.description);
            const response = await fetch('/api/ai', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ prompt }),
            });
            
            const data = await response.json();
            
            if (!response.ok) {
                throw new Error(data.error || 'Failed to get AI suggestions');
            }

            if (data.suggestion) {
                // Split suggestions by new lines and add them as separate notes
                const suggestions = data.suggestion.split('\n').filter((s: string) => s.trim().length > 0);
                
                let updated = canvas;
                for (const s of suggestions) {
                    updated = addNoteToSection(updated, section, s.replace(/^[-*]\s*/, ''));
                }
                
                setCanvas(updated);
                saveCanvas(updated);
            }
        } catch (error: any) {
            console.error('AI Suggestion Error:', error);
            alert(error.message || 'Failed to get AI suggestions. AI service might be busy.');
        }
    };

    if (!canvas) return <div className="p-8">Loading...</div>;

    return (
        <div className="min-h-screen bg-gray-100 p-4 md:p-8">
            {/* Header */}
            <div className="max-w-[1400px] mx-auto mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                    <button 
                        onClick={() => router.push('/')}
                        className="p-2 hover:bg-white rounded-full transition-colors"
                    >
                        <ChevronLeft size={24} />
                    </button>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">{canvas.name}</h1>
                        <p className="text-sm text-gray-500">{canvas.description}</p>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2 text-sm text-gray-500 mr-2">
                        {saving ? (
                            <span className="flex items-center gap-1"><Save size={14} className="animate-pulse" /> Saving...</span>
                        ) : (
                            <span className="flex items-center gap-1"><Save size={14} /> All changes saved</span>
                        )}
                    </div>
                    <button className="flex items-center gap-2 bg-white border border-gray-200 px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors">
                        <Share2 size={16} /> Share
                    </button>
                    <Link 
                        href={`/pitchdeck/${canvas.id}`}
                        className="flex items-center gap-2 bg-purple-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-purple-700 transition-colors"
                    >
                        <Presentation size={16} /> Generate Pitch Deck
                    </Link>
                    
                    {isClient && (
                        <PDFDownloadLink 
                            document={<CanvasPDF canvas={canvas} />} 
                            fileName={`${canvas.name.replace(/\s+/g, '_')}.pdf`}
                            className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
                        >
                            {({ loading }) => (
                                <>
                                    <Download size={16} />
                                    {loading ? 'Preparing PDF...' : 'Export PDF'}
                                </>
                            )}
                        </PDFDownloadLink>
                    )}
                </div>
            </div>

            {/* Business Model Canvas 9-Box Grid */}
            <div className="max-w-[1400px] mx-auto bg-gray-200 border-2 border-gray-300 grid grid-cols-10 grid-rows-2 gap-[2px] shadow-2xl rounded-sm overflow-hidden h-[calc(100vh-180px)] min-h-[600px]">
                
                {/* 1. Key Partners */}
                <CanvasBox 
                    title="Key Partners" 
                    section="keyPartners"
                    notes={canvas.sections.keyPartners}
                    onAddNote={(c) => handleAddNote('keyPartners', c)}
                    onUpdateNote={(id, u) => handleUpdateNote('keyPartners', id, u)}
                    onDeleteNote={(id) => handleDeleteNote('keyPartners', id)}
                    onAiSuggest={() => handleAiSuggest('keyPartners', 'Key Partners')}
                    className="col-span-2 row-span-2"
                    icon={<Users size={16} className="text-blue-500" />}
                />

                {/* 2. Key Activities */}
                <CanvasBox 
                    title="Key Activities" 
                    section="keyActivities"
                    notes={canvas.sections.keyActivities}
                    onAddNote={(c) => handleAddNote('keyActivities', c)}
                    onUpdateNote={(id, u) => handleUpdateNote('keyActivities', id, u)}
                    onDeleteNote={(id) => handleDeleteNote('keyActivities', id)}
                    onAiSuggest={() => handleAiSuggest('keyActivities', 'Key Activities')}
                    className="col-span-2 row-span-1"
                    icon={<Zap size={16} className="text-blue-500" />}
                />

                {/* 3. Value Propositions */}
                <CanvasBox 
                    title="Value Propositions" 
                    section="valuePropositions"
                    notes={canvas.sections.valuePropositions}
                    onAddNote={(c) => handleAddNote('valuePropositions', c)}
                    onUpdateNote={(id, u) => handleUpdateNote('valuePropositions', id, u)}
                    onDeleteNote={(id) => handleDeleteNote('valuePropositions', id)}
                    onAiSuggest={() => handleAiSuggest('valuePropositions', 'Value Propositions')}
                    className="col-span-2 row-span-2"
                    icon={<Gift size={16} className="text-blue-500" />}
                />

                {/* 4. Customer Relationships */}
                <CanvasBox 
                    title="Customer Relationships" 
                    section="customerRelationships"
                    notes={canvas.sections.customerRelationships}
                    onAddNote={(c) => handleAddNote('customerRelationships', c)}
                    onUpdateNote={(id, u) => handleUpdateNote('customerRelationships', id, u)}
                    onDeleteNote={(id) => handleDeleteNote('customerRelationships', id)}
                    onAiSuggest={() => handleAiSuggest('customerRelationships', 'Customer Relationships')}
                    className="col-span-2 row-span-1"
                    icon={<Heart size={16} className="text-blue-500" />}
                />

                {/* 5. Customer Segments */}
                <CanvasBox 
                    title="Customer Segments" 
                    section="customerSegments"
                    notes={canvas.sections.customerSegments}
                    onAddNote={(c) => handleAddNote('customerSegments', c)}
                    onUpdateNote={(id, u) => handleUpdateNote('customerSegments', id, u)}
                    onDeleteNote={(id) => handleDeleteNote('customerSegments', id)}
                    onAiSuggest={() => handleAiSuggest('customerSegments', 'Customer Segments')}
                    className="col-span-2 row-span-2"
                    icon={<UserPlus size={16} className="text-blue-500" />}
                />

                {/* 6. Key Resources */}
                <CanvasBox 
                    title="Key Resources" 
                    section="keyResources"
                    notes={canvas.sections.keyResources}
                    onAddNote={(c) => handleAddNote('keyResources', c)}
                    onUpdateNote={(id, u) => handleUpdateNote('keyResources', id, u)}
                    onDeleteNote={(id) => handleDeleteNote('keyResources', id)}
                    onAiSuggest={() => handleAiSuggest('keyResources', 'Key Resources')}
                    className="col-span-2 row-span-1"
                    icon={<Layers size={16} className="text-blue-500" />}
                />

                {/* 7. Channels */}
                <CanvasBox 
                    title="Channels" 
                    section="channels"
                    notes={canvas.sections.channels}
                    onAddNote={(c) => handleAddNote('channels', c)}
                    onUpdateNote={(id, u) => handleUpdateNote('channels', id, u)}
                    onDeleteNote={(id) => handleDeleteNote('channels', id)}
                    onAiSuggest={() => handleAiSuggest('channels', 'Channels')}
                    className="col-span-2 row-span-1"
                    icon={<Truck size={16} className="text-blue-500" />}
                />

                {/* 8. Cost Structure */}
                <CanvasBox 
                    title="Cost Structure" 
                    section="costStructure"
                    notes={canvas.sections.costStructure}
                    onAddNote={(c) => handleAddNote('costStructure', c)}
                    onUpdateNote={(id, u) => handleUpdateNote('costStructure', id, u)}
                    onDeleteNote={(id) => handleDeleteNote('costStructure', id)}
                    onAiSuggest={() => handleAiSuggest('costStructure', 'Cost Structure')}
                    className="col-span-5 row-span-1"
                    icon={<Wallet size={16} className="text-blue-500" />}
                />

                {/* 9. Revenue Streams */}
                <CanvasBox 
                    title="Revenue Streams" 
                    section="revenueStreams"
                    notes={canvas.sections.revenueStreams}
                    onAddNote={(c) => handleAddNote('revenueStreams', c)}
                    onUpdateNote={(id, u) => handleUpdateNote('revenueStreams', id, u)}
                    onDeleteNote={(id) => handleDeleteNote('revenueStreams', id)}
                    onAiSuggest={() => handleAiSuggest('revenueStreams', 'Revenue Streams')}
                    className="col-span-5 row-span-1"
                    icon={<DollarSign size={16} className="text-blue-500" />}
                />

            </div>

            {/* Footer / Status */}
            <div className="max-w-[1400px] mx-auto mt-4 text-center">
                <p className="text-xs text-gray-400">Based on the Strategyzer Business Model Canvas methodology.</p>
            </div>
        </div>
    );
}
