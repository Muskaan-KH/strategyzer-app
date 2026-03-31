import { Canvas, Note, DEFAULT_CANVAS_SECTIONS } from '../types';
import { v4 as uuidv4 } from 'uuid';

export const createNewCanvas = (name: string, description: string): Canvas => {
    return {
        id: uuidv4(),
        name,
        description,
        status: 'ideation',
        strategicPriority: 'medium',
        sections: { ...DEFAULT_CANVAS_SECTIONS },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
    };
};

export const addNoteToSection = (canvas: Canvas, section: keyof Canvas['sections'], content: string): Canvas => {
    const newNote: Note = {
        id: uuidv4(),
        content,
        color: '#fef3c7', // Default yellow
    };

    const updatedSections = {
        ...canvas.sections,
        [section]: [...canvas.sections[section], newNote],
    };

    return {
        ...canvas,
        sections: updatedSections,
        updatedAt: new Date().toISOString(),
    };
};

export const updateNoteInSection = (
    canvas: Canvas,
    section: keyof Canvas['sections'],
    noteId: string,
    updates: Partial<Note>
): Canvas => {
    const updatedSections = {
        ...canvas.sections,
        [section]: canvas.sections[section].map((note) =>
            note.id === noteId ? { ...note, ...updates } : note
        ),
    };

    return {
        ...canvas,
        sections: updatedSections,
        updatedAt: new Date().toISOString(),
    };
};

export const deleteNoteFromSection = (
    canvas: Canvas,
    section: keyof Canvas['sections'],
    noteId: string
): Canvas => {
    const updatedSections = {
        ...canvas.sections,
        [section]: canvas.sections[section].filter((note) => note.id !== noteId),
    };

    return {
        ...canvas,
        sections: updatedSections,
        updatedAt: new Date().toISOString(),
    };
};
