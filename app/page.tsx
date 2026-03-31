'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { PitchDeck, Canvas, DEFAULT_CANVAS_SECTIONS } from '@/lib/types';
import { Plus, Layout, Presentation, Trash2, Edit, TrendingUp, Users } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

export default function Home() {
  const [decks, setDecks] = useState<PitchDeck[]>([]);
  const [canvases, setCanvases] = useState<Canvas[]>([]);

  useEffect(() => {
    const savedDecks = localStorage.getItem('pitchdecks');
    if (savedDecks) setDecks(JSON.parse(savedDecks));

    const savedCanvases = localStorage.getItem('strategyzer_canvases');
    if (savedCanvases) setCanvases(JSON.parse(savedCanvases));
  }, []);

  const createNewCanvas = () => {
    const newCanvas: Canvas = {
      id: uuidv4(),
      name: `New Business Model Canvas`,
      description: 'Strategyzer methodology implementation',
      status: 'ideation',
      strategicPriority: 'medium',
      sections: { ...DEFAULT_CANVAS_SECTIONS },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    
    const updated = [...canvases, newCanvas];
    setCanvases(updated);
    localStorage.setItem('strategyzer_canvases', JSON.stringify(updated));
  };

  const deleteCanvas = (id: string) => {
    const updated = canvases.filter(c => c.id !== id);
    setCanvases(updated);
    localStorage.setItem('strategyzer_canvases', JSON.stringify(updated));
  };

  const deleteDeck = (id: string) => {
    const updated = decks.filter(deck => deck.id !== id);
    setDecks(updated);
    localStorage.setItem('pitchdecks', JSON.stringify(updated));
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Strategyzer Dashboard</h1>
        <div className="flex gap-3">
          <button 
            onClick={createNewCanvas}
            className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
          >
            <Plus size={18} /> New Canvas
          </button>
          <Link 
            href="/portfolio"
            className="flex items-center gap-2 bg-white border border-gray-200 px-4 py-2 rounded-lg hover:bg-gray-50 transition"
          >
            <TrendingUp size={18} className="text-blue-600" /> Portfolio Map
          </Link>
          <Link 
            href="/team"
            className="flex items-center gap-2 bg-white border border-gray-200 px-4 py-2 rounded-lg hover:bg-gray-50 transition"
          >
            <Users size={18} className="text-blue-600" /> Team Map
          </Link>
          <Link 
            href="/create"
            className="flex items-center gap-2 bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition"
          >
            <Plus size={18} /> New Pitch Deck
          </Link>
        </div>
      </div>

      <div className="grid gap-8">
        {/* Canvases Section */}
        <section>
          <div className="flex items-center gap-2 mb-4 border-b pb-2">
            <Layout className="text-blue-600" size={24} />
            <h2 className="text-2xl font-semibold">Business Model Canvases</h2>
          </div>
          
          {canvases.length === 0 ? (
            <div className="bg-white border-2 border-dashed rounded-xl p-12 text-center">
              <p className="text-gray-500 mb-4">No Business Model Canvases yet.</p>
              <button 
                onClick={createNewCanvas}
                className="text-blue-600 font-medium hover:underline"
              >
                Create your first Strategyzer BMC
              </button>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {canvases.map(canvas => (
                <div key={canvas.id} className="bg-white border rounded-lg p-5 shadow-sm hover:shadow-md transition">
                  <div className="flex justify-between items-start mb-3">
                    <h3 className="text-lg font-bold truncate">{canvas.name}</h3>
                    <span className="text-[10px] uppercase font-bold px-2 py-1 bg-gray-100 rounded text-gray-500">
                      {canvas.status}
                    </span>
                  </div>
                  <p className="text-gray-500 text-sm mb-4 line-clamp-2">{canvas.description}</p>
                  <div className="flex gap-2 mt-auto">
                    <Link
                      href={`/canvas/${canvas.id}`}
                      className="flex-1 flex justify-center items-center gap-1 bg-blue-50 text-blue-600 px-3 py-2 rounded font-medium hover:bg-blue-100 transition"
                    >
                      <Edit size={16} /> Edit Canvas
                    </Link>
                    <button
                      onClick={() => deleteCanvas(canvas.id)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded transition"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Pitch Decks Section */}
        <section>
          <div className="flex items-center gap-2 mb-4 border-b pb-2">
            <Presentation className="text-purple-600" size={24} />
            <h2 className="text-2xl font-semibold">Pitch Decks</h2>
          </div>

          {decks.length === 0 ? (
            <div className="bg-white border-2 border-dashed rounded-xl p-12 text-center">
              <p className="text-gray-500 mb-4">You haven't created any pitch decks yet.</p>
              <Link href="/create" className="text-purple-600 font-medium hover:underline">
                Create your first Pitch Deck
              </Link>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {decks.map(deck => (
                <div key={deck.id} className="bg-white border rounded-lg p-5 shadow-sm hover:shadow-md transition">
                  <h3 className="text-lg font-bold mb-1 truncate">{deck.name}</h3>
                  <p className="text-gray-500 text-sm mb-4">
                    {deck.slides.length} slides • Updated {new Date(deck.updatedAt).toLocaleDateString()}
                  </p>
                  <div className="flex gap-2">
                    <Link
                      href={`/pitchdeck/edit/${deck.id}`}
                      className="flex-1 flex justify-center items-center gap-1 bg-purple-50 text-purple-600 px-3 py-2 rounded font-medium hover:bg-purple-100 transition"
                    >
                      <Edit size={16} /> Edit Deck
                    </Link>
                    <button
                      onClick={() => deleteDeck(deck.id)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded transition"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}