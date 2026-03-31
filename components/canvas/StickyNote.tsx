import React, { useState } from 'react';
import { Note } from '@/lib/types';
import { Trash2, Edit3, Check, X } from 'lucide-react';

interface StickyNoteProps {
    note: Note;
    onUpdate: (updates: Partial<Note>) => void;
    onDelete: () => void;
}

export const StickyNote: React.FC<StickyNoteProps> = ({ note, onUpdate, onDelete }) => {
    const [isEditing, setIsEditing] = useState(false);
    const [content, setContent] = useState(note.content);

    const handleSave = () => {
        onUpdate({ content });
        setIsEditing(false);
    };

    return (
        <div 
            className="group relative p-3 shadow-md rounded-sm aspect-square flex flex-col justify-between transition-transform hover:scale-105 active:scale-95"
            style={{ backgroundColor: note.color || '#fef3c7' }}
        >
            {isEditing ? (
                <div className="flex flex-col h-full">
                    <textarea
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                        className="flex-1 bg-transparent border-none outline-none resize-none text-sm font-medium"
                        autoFocus
                    />
                    <div className="flex justify-end gap-1 mt-2">
                        <button onClick={handleSave} className="p-1 hover:bg-black/5 rounded text-green-700">
                            <Check size={14} />
                        </button>
                        <button onClick={() => setIsEditing(false)} className="p-1 hover:bg-black/5 rounded text-red-700">
                            <X size={14} />
                        </button>
                    </div>
                </div>
            ) : (
                <>
                    <p className="text-sm font-medium text-gray-800 line-clamp-4">{note.content}</p>
                    <div className="absolute top-1 right-1 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={() => setIsEditing(true)} className="p-1 hover:bg-black/5 rounded text-gray-600">
                            <Edit3 size={12} />
                        </button>
                        <button onClick={onDelete} className="p-1 hover:bg-black/5 rounded text-red-600">
                            <Trash2 size={12} />
                        </button>
                    </div>
                </>
            )}
        </div>
    );
};
