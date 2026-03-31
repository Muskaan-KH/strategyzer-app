'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { 
  Plus, Trash2, Save, Download, PlusCircle, Brain, 
  ChevronLeft, History, FilePlus, AlertCircle, CheckCircle2, Circle
} from 'lucide-react';
import { StrategyzerCanvas, CanvasNote, CanvasSections, HypothesisStatus } from '@/lib/types';
import { generateCanvasContent, formatCanvasForContext } from '@/lib/ai';

const EMPTY_SECTIONS: CanvasSections = {
  keyPartners: [],
  keyActivities: [],
  keyResources: [],
  valuePropositions: [],
  customerRelationships: [],
  channels: [],
  customerSegments: [],
  costStructure: [],
  revenueStreams: [],
};

const SECTION_METADATA = [
  { id: 'keyPartners', title: 'Key Partners', icon: '🤝', gridArea: 'kp', description: 'Who are our key partners and suppliers?' },
  { id: 'keyActivities', title: 'Key Activities', icon: '⚙️', gridArea: 'ka', description: 'What key activities do our value propositions require?' },
  { id: 'keyResources', title: 'Key Resources', icon: '🔋', gridArea: 'kr', description: 'What key resources do our value propositions require?' },
  { id: 'valuePropositions', title: 'Value Propositions', icon: '💎', gridArea: 'vp', description: 'What value do we deliver to the customer?' },
  { id: 'customerRelationships', title: 'Customer Relationships', icon: '❤️', gridArea: 'cr', description: 'How do we interact with each customer segment?' },
  { id: 'channels', title: 'Channels', icon: '🚚', gridArea: 'ch', description: 'Through which channels do our customer segments want to be reached?' },
  { id: 'customerSegments', title: 'Customer Segments', icon: '👥', gridArea: 'cs', description: 'For whom are we creating value?' },
  { id: 'costStructure', title: 'Cost Structure', icon: '💰', gridArea: 'cost', description: 'What are the most important costs inherent in our business model?' },
  { id: 'revenueStreams', title: 'Revenue Streams', icon: '💵', gridArea: 'rev', description: 'For what value are our customers really willing to pay?' },
];

export default function BusinessModelCanvas() {
  const [canvases, setCanvases] = useState<StrategyzerCanvas[]>([]);
  const [currentId, setCurrentId] = useState<string | null>(null);
  const [isEditingNote, setIsEditingNote] = useState<{ section: keyof CanvasSections, noteIndex: number | null } | null>(null);
  const [noteForm, setNoteForm] = useState<CanvasNote>({ id: '', title: '', description: '', status: 'unknown' });
  const [isGenerating, setIsGenerating] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'editor' | 'list'>('list');

  // Load from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('strategyzer_canvases');
    if (saved) {
      try {
        setCanvases(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to load canvases', e);
      }
    }
  }, []);

  // Save to localStorage
  useEffect(() => {
    if (canvases.length > 0) {
      localStorage.setItem('strategyzer_canvases', JSON.stringify(canvases));
    }
  }, [canvases]);

  const currentCanvas = useMemo(() => 
    canvases.find(c => c.id === currentId) || null,
  [canvases, currentId]);

  const createNewCanvas = () => {
    const newCanvas: StrategyzerCanvas = {
      id: crypto.randomUUID(),
      name: 'New Business Model',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      sections: { ...EMPTY_SECTIONS }
    };
    setCanvases([...canvases, newCanvas]);
    setCurrentId(newCanvas.id);
    setViewMode('editor');
  };

  const deleteCanvas = (id: string) => {
    if (confirm('Are you sure you want to delete this canvas?')) {
      setCanvases(canvases.filter(c => c.id !== id));
      if (currentId === id) setCurrentId(null);
    }
  };

  const updateCanvasName = (name: string) => {
    if (!currentId) return;
    setCanvases(canvases.map(c => 
      c.id === currentId ? { ...c, name, updatedAt: new Date().toISOString() } : c
    ));
  };

  const addNote = (section: keyof CanvasSections) => {
    setIsEditingNote({ section, noteIndex: null });
    setNoteForm({ id: crypto.randomUUID(), title: '', description: '', status: 'unknown' });
  };

  const editNote = (section: keyof CanvasSections, index: number) => {
    setIsEditingNote({ section, noteIndex: index });
    setNoteForm({ ...currentCanvas!.sections[section][index] });
  };

  const saveNote = () => {
    if (!currentId || !isEditingNote) return;
    const { section, noteIndex } = isEditingNote;
    
    const newSections = { ...currentCanvas!.sections };
    if (noteIndex === null) {
      newSections[section] = [...newSections[section], noteForm];
    } else {
      newSections[section] = [...newSections[section]];
      newSections[section][noteIndex] = noteForm;
    }

    setCanvases(canvases.map(c => 
      c.id === currentId ? { ...c, sections: newSections, updatedAt: new Date().toISOString() } : c
    ));
    setIsEditingNote(null);
  };

  const removeNote = (section: keyof CanvasSections, index: number) => {
    if (!currentId) return;
    const newSections = { ...currentCanvas!.sections };
    newSections[section] = newSections[section].filter((_, i) => i !== index);
    
    setCanvases(canvases.map(c => 
      c.id === currentId ? { ...c, sections: newSections, updatedAt: new Date().toISOString() } : c
    ));
  };

  const handleAIRequest = async (sectionKey: keyof CanvasSections, sectionTitle: string) => {
    if (!currentCanvas) return;
    setIsGenerating(sectionKey);
    const context = formatCanvasForContext(currentCanvas.sections);
    const suggestion = await generateCanvasContent(sectionTitle, context);
    
    const newNote: CanvasNote = {
      id: crypto.randomUUID(),
      title: suggestion.title,
      description: suggestion.description,
      status: 'unknown'
    };

    const newSections = { ...currentCanvas.sections };
    newSections[sectionKey] = [...newSections[sectionKey], newNote];

    setCanvases(canvases.map(c => 
      c.id === currentCanvas.id ? { ...c, sections: newSections, updatedAt: new Date().toISOString() } : c
    ));
    setIsGenerating(null);
  };

  const exportPDF = () => {
    const printContent = document.getElementById('canvas-print-area');
    if (!printContent) return;
    window.print();
  };

  if (viewMode === 'list') {
    return (
      <div className="min-h-[80vh] py-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">My Business Strategy Canvases</h1>
          <button 
            onClick={createNewCanvas}
            className="flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-xl hover:bg-blue-700 transition-all font-semibold shadow-lg shadow-blue-100"
          >
            <Plus size={20} />
            Create New Canvas
          </button>
        </div>

        {canvases.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-3xl border-2 border-dashed border-gray-200">
            <div className="bg-blue-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
              <History size={40} className="text-blue-500" />
            </div>
            <h2 className="text-xl font-semibold text-gray-600">No canvases found</h2>
            <p className="text-gray-400 mt-2">Start plotting your business model today.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {canvases.sort((a,b) => b.updatedAt.localeCompare(a.updatedAt)).map(canvas => (
              <div 
                key={canvas.id} 
                className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm hover:shadow-xl transition-all group cursor-pointer"
                onClick={() => { setCurrentId(canvas.id); setViewMode('editor'); }}
              >
                <div className="flex justify-between items-start mb-4">
                  <div className="p-3 bg-blue-50 rounded-xl">
                    <FilePlus className="text-blue-600" size={24} />
                  </div>
                  <button 
                    onClick={(e) => { e.stopPropagation(); deleteCanvas(canvas.id); }}
                    className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-1 group-hover:text-blue-600 transition-colors">
                  {canvas.name}
                </h3>
                <p className="text-sm text-gray-400">
                  Last updated {new Date(canvas.updatedAt).toLocaleDateString()}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  if (!currentCanvas) return null;

  return (
    <div className="py-6">
      {/* Header Actions */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8 no-print">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => setViewMode('list')}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <ChevronLeft size={24} />
          </button>
          <input 
            type="text" 
            value={currentCanvas.name}
            onChange={(e) => updateCanvasName(e.target.value)}
            className="text-2xl font-bold bg-transparent border-b border-transparent hover:border-gray-300 focus:border-blue-500 focus:outline-none px-2 transition-all"
          />
        </div>
        <div className="flex gap-3">
          <button 
            onClick={exportPDF}
            className="flex items-center gap-2 bg-gray-900 text-white px-4 py-2.5 rounded-xl hover:bg-black transition-all font-medium text-sm"
          >
            <Download size={18} />
            Export PDF
          </button>
          <button 
            onClick={createNewCanvas}
            className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2.5 rounded-xl hover:bg-blue-700 transition-all font-medium text-sm"
          >
            <Plus size={18} />
            New Canvas
          </button>
        </div>
      </div>

      {/* Main Canvas Grid */}
      <div id="canvas-print-area" className="bg-gray-900 p-1.5 rounded-2xl shadow-2xl overflow-x-auto min-w-[1000px] mb-8">
        <div className="grid grid-cols-5 gap-1.5 h-[800px]">
          {/* Section: Key Partners */}
          <CanvasSection 
            meta={SECTION_METADATA[0]} 
            notes={currentCanvas.sections.keyPartners}
            className="row-span-2"
            onAdd={() => addNote('keyPartners')}
            onEdit={(i) => editNote('keyPartners', i)}
            onRemove={(i) => removeNote('keyPartners', i)}
            onAI={() => handleAIRequest('keyPartners', 'Key Partners')}
            isGenerating={isGenerating === 'keyPartners'}
          />

          {/* Column 2 */}
          <div className="grid grid-rows-2 gap-1.5">
            <CanvasSection 
              meta={SECTION_METADATA[1]} 
              notes={currentCanvas.sections.keyActivities}
              onAdd={() => addNote('keyActivities')}
              onEdit={(i) => editNote('keyActivities', i)}
              onRemove={(i) => removeNote('keyActivities', i)}
              onAI={() => handleAIRequest('keyActivities', 'Key Activities')}
              isGenerating={isGenerating === 'keyActivities'}
            />
            <CanvasSection 
              meta={SECTION_METADATA[2]} 
              notes={currentCanvas.sections.keyResources}
              onAdd={() => addNote('keyResources')}
              onEdit={(i) => editNote('keyResources', i)}
              onRemove={(i) => removeNote('keyResources', i)}
              onAI={() => handleAIRequest('keyResources', 'Key Resources')}
              isGenerating={isGenerating === 'keyResources'}
            />
          </div>

          {/* Section: Value Proposition */}
          <CanvasSection 
            meta={SECTION_METADATA[3]} 
            notes={currentCanvas.sections.valuePropositions}
            className="row-span-2"
            onAdd={() => addNote('valuePropositions')}
            onEdit={(i) => editNote('valuePropositions', i)}
            onRemove={(i) => removeNote('valuePropositions', i)}
            onAI={() => handleAIRequest('valuePropositions', 'Value Propositions')}
            isGenerating={isGenerating === 'valuePropositions'}
          />

          {/* Column 4 */}
          <div className="grid grid-rows-2 gap-1.5">
            <CanvasSection 
              meta={SECTION_METADATA[4]} 
              notes={currentCanvas.sections.customerRelationships}
              onAdd={() => addNote('customerRelationships')}
              onEdit={(i) => editNote('customerRelationships', i)}
              onRemove={(i) => removeNote('customerRelationships', i)}
              onAI={() => handleAIRequest('customerRelationships', 'Customer Relationships')}
              isGenerating={isGenerating === 'customerRelationships'}
            />
            <CanvasSection 
              meta={SECTION_METADATA[5]} 
              notes={currentCanvas.sections.channels}
              onAdd={() => addNote('channels')}
              onEdit={(i) => editNote('channels', i)}
              onRemove={(i) => removeNote('channels', i)}
              onAI={() => handleAIRequest('channels', 'Channels')}
              isGenerating={isGenerating === 'channels'}
            />
          </div>

          {/* Section: Customer Segments */}
          <CanvasSection 
            meta={SECTION_METADATA[6]} 
            notes={currentCanvas.sections.customerSegments}
            className="row-span-2"
            onAdd={() => addNote('customerSegments')}
            onEdit={(i) => editNote('customerSegments', i)}
            onRemove={(i) => removeNote('customerSegments', i)}
            onAI={() => handleAIRequest('customerSegments', 'Customer Segments')}
            isGenerating={isGenerating === 'customerSegments'}
          />

          {/* Row Bottom: Cost & Revenue */}
          <CanvasSection 
            meta={SECTION_METADATA[7]} 
            notes={currentCanvas.sections.costStructure}
            className="col-span-2.5 h-[200px]"
            containerClassName="col-span-3"
            onAdd={() => addNote('costStructure')}
            onEdit={(i) => editNote('costStructure', i)}
            onRemove={(i) => removeNote('costStructure', i)}
            onAI={() => handleAIRequest('costStructure', 'Cost Structure')}
            isGenerating={isGenerating === 'costStructure'}
          />
          <CanvasSection 
            meta={SECTION_METADATA[8]} 
            notes={currentCanvas.sections.revenueStreams}
            className="col-span-2.5 h-[200px]"
            containerClassName="col-span-2"
            onAdd={() => addNote('revenueStreams')}
            onEdit={(i) => editNote('revenueStreams', i)}
            onRemove={(i) => removeNote('revenueStreams', i)}
            onAI={() => handleAIRequest('revenueStreams', 'Revenue Streams')}
            isGenerating={isGenerating === 'revenueStreams'}
          />
        </div>
      </div>

      {/* Note Edit Modal */}
      {isEditingNote && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[100] p-4 no-print">
          <div className="bg-white rounded-3xl w-full max-w-lg shadow-2xl transform transition-all overflow-hidden">
            <div className="p-8">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-gray-900">
                  {isEditingNote.noteIndex === null ? 'Add New Note' : 'Edit Note'}
                </h3>
                <button 
                  onClick={() => setIsEditingNote(null)}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <Trash2 size={20} />
                </button>
              </div>
              
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Title</label>
                  <input 
                    type="text" 
                    value={noteForm.title}
                    onChange={(e) => setNoteForm({...noteForm, title: e.target.value})}
                    placeholder="e.g. Premium Subscription"
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Description</label>
                  <textarea 
                    rows={4}
                    value={noteForm.description}
                    onChange={(e) => setNoteForm({...noteForm, description: e.target.value})}
                    placeholder="Describe how this creates value..."
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all resize-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-4">Hypothesis Status</label>
                  <div className="flex gap-3">
                    {(['unknown', 'valid', 'invalid'] as HypothesisStatus[]).map((status) => (
                      <button 
                        key={status}
                        onClick={() => setNoteForm({...noteForm, status})}
                        className={`flex-1 py-3 px-4 rounded-xl text-sm font-semibold transition-all border ${
                          noteForm.status === status 
                          ? status === 'valid' ? 'bg-green-600 border-green-600 text-white' : 
                            status === 'invalid' ? 'bg-red-600 border-red-600 text-white' : 
                            'bg-gray-900 border-gray-900 text-white'
                          : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
                        }`}
                      >
                        {status.toUpperCase()}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
            <div className="bg-gray-50 p-6 flex gap-3">
              <button 
                onClick={() => setIsEditingNote(null)}
                className="flex-1 py-3 px-4 rounded-xl font-semibold bg-white border border-gray-200 text-gray-600 hover:bg-gray-100 transition-all"
              >
                Cancel
              </button>
              <button 
                onClick={saveNote}
                className="flex-2 py-3 px-8 rounded-xl font-semibold bg-blue-600 text-white hover:bg-blue-700 transition-all shadow-lg shadow-blue-100"
              >
                Save Note
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Global CSS for Print */}
      <style jsx global>{`
        @media print {
          body * { visibility: hidden; }
          #canvas-print-area, #canvas-print-area * { visibility: visible; }
          #canvas-print-area { 
            position: absolute; 
            left: 0; 
            top: 0; 
            width: 100%; 
            height: auto;
            min-width: 100%;
            background: #fff !important;
            border-radius: 0;
            padding: 0;
          }
          .no-print { display: none !important; }
          .canvas-cell { border: 1px solid #111 !important; color: #000 !important; }
          .note-card { border: 1px solid #eee !important; background: #fff !important; color: #000 !important; }
          .status-icon { display: block !important; }
        }
      `}</style>
    </div>
  );
}

function CanvasSection({ meta, notes, className, containerClassName, onAdd, onEdit, onRemove, onAI, isGenerating }: any) {
  return (
    <div className={`bg-white p-4 h-full flex flex-col relative group/section canvas-cell ${containerClassName} ${className}`}>
      <div className="flex justify-between items-start mb-4">
        <div>
          <span className="text-2xl mb-1 block no-print">{meta.icon}</span>
          <h2 className="text-xs font-black uppercase tracking-widest text-gray-400">{meta.title}</h2>
        </div>
        <div className="flex gap-1 no-print">
          <button 
            onClick={onAI}
            disabled={isGenerating}
            className="p-1.5 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors disabled:opacity-50"
            title="Generate AI suggestion"
          >
            {isGenerating ? <Circle className="animate-pulse" size={16} /> : <Brain size={16} />}
          </button>
          <button 
            onClick={onAdd}
            className="p-1.5 text-gray-400 hover:bg-gray-100 rounded-lg transition-colors"
            title="Add note"
          >
            <Plus size={16} />
          </button>
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto pr-1 space-y-2 scrollbar-thin scrollbar-thumb-gray-200">
        {notes.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-4">
            <p className="text-[10px] text-gray-300 italic mb-2 no-print">{meta.description}</p>
          </div>
        ) : (
          notes.map((note: CanvasNote, i: number) => (
            <div 
              key={note.id}
              onClick={() => onEdit(i)}
              className={`note-card p-3 rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-all cursor-pointer group relative overflow-hidden ${
                note.status === 'valid' ? 'border-l-4 border-l-green-500' : 
                note.status === 'invalid' ? 'border-l-4 border-l-red-500' : 'border-l-4 border-l-gray-400'
              }`}
            >
              <div className="flex justify-between items-start mb-1">
                <h4 className="text-sm font-bold text-gray-800 leading-tight pr-4">{note.title}</h4>
                <div className="status-icon">
                  {note.status === 'valid' ? <CheckCircle2 className="text-green-500" size={12} /> :
                   note.status === 'invalid' ? <AlertCircle className="text-red-500" size={12} /> : null}
                </div>
              </div>
              <p className="text-[11px] text-gray-500 line-clamp-2 leading-relaxed">{note.description}</p>
              
              <button 
                onClick={(e) => { e.stopPropagation(); onRemove(i); }}
                className="absolute top-2 right-2 text-gray-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all no-print"
              >
                <Trash2 size={12} />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
