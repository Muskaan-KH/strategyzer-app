import React, { useState } from 'react';
import { Note, Canvas } from '@/lib/types';
import { StickyNote } from './StickyNote';
import { Plus, Sparkles } from 'lucide-react';

interface CanvasBoxProps {
    title: string;
    section: keyof Canvas['sections'];
    notes: Note[];
    onAddNote: (content: string) => void;
    onUpdateNote: (id: string, updates: Partial<Note>) => void;
    onDeleteNote: (id: string) => void;
    onAiSuggest?: () => void;
    className?: string;
    icon?: React.ReactNode;
}

export const CanvasBox: React.FC<CanvasBoxProps> = ({
    title,
    section,
    notes,
    onAddNote,
    onUpdateNote,
    onDeleteNote,
    onAiSuggest,
    className = "",
    icon
}) => {
    const [isAdding, setIsAdding] = useState(false);
    const [newNoteContent, setNewNoteContent] = useState("");

    const handleAdd = () => {
        if (newNoteContent.trim()) {
            onAddNote(newNoteContent);
            setNewNoteContent("");
            setIsAdding(false);
        }
    };

    const [isGenerating, setIsGenerating] = useState(false);

    const handleAiSuggest = async () => {
        if (!onAiSuggest) return;
        setIsGenerating(true);
        try {
            await onAiSuggest();
        } finally {
            setIsGenerating(false);
        }
    };

    return (
        <div className={`flex flex-col border border-gray-200 bg-white min-h-[200px] ${className}`}>
            {/* Header */}
            <div className="flex justify-between items-center p-3 border-b border-gray-100 bg-gray-50/50">
                <div className="flex items-center gap-2">
                    {icon}
                    <h3 className="text-xs font-bold uppercase tracking-wider text-gray-600">{title}</h3>
                </div>
                <div className="flex gap-1">
                    {onAiSuggest && (
                        <button 
                            onClick={handleAiSuggest}
                            disabled={isGenerating}
                            className={`p-1 rounded text-purple-600 transition-colors ${isGenerating ? 'animate-pulse bg-purple-50' : 'hover:bg-purple-100'}`}
                            title="AI Suggestions"
                        >
                            <Sparkles size={14} />
                        </button>
                    )}
                    <button 
                        onClick={() => setIsAdding(true)}
                        className="p-1 hover:bg-blue-100 rounded text-blue-600 transition-colors"
                        title="Add Note"
                    >
                        <Plus size={14} />
                    </button>
                </div>
            </div>

            {/* List of Notes */}
            <div className="flex-1 p-3 grid grid-cols-2 gap-3 auto-rows-max overflow-y-auto">
                {notes.map((note) => (
                    <StickyNote
                        key={note.id}
                        note={note}
                        onUpdate={(updates) => onUpdateNote(note.id, updates)}
                        onDelete={() => onDeleteNote(note.id)}
                    />
                ))}

                {isAdding && (
                    <div className="p-3 shadow-md rounded-sm bg-blue-50 aspect-square flex flex-col justify-between">
                        <textarea
                            value={newNoteContent}
                            onChange={(e) => setNewNoteContent(e.target.value)}
                            onBlur={handleAdd}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter' && !e.shiftKey) {
                                    e.preventDefault();
                                    handleAdd();
                                }
                            }}
                            className="flex-1 bg-transparent border-none outline-none resize-none text-sm font-medium"
                            placeholder="Type here..."
                            autoFocus
                        />
                        <div className="flex justify-end gap-1 mt-2">
                            <button onClick={handleAdd} className="p-1 text-blue-600 hover:bg-blue-100 rounded">
                                <Plus size={14} />
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};
