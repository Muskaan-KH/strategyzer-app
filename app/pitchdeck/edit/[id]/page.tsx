'use client';

import { Sparkles, Download, ChevronLeft, ChevronRight } from 'lucide-react';
import { generateSlideContent } from '@/lib/ai';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { PitchDeck, Slide } from '@/lib/types';

export default function EditDeck() {
  const [generating, setGenerating] = useState(false);
  const params = useParams();
  const router = useRouter();
  const [deck, setDeck] = useState<PitchDeck | null>(null);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [saving, setSaving] = useState(false);

  // Load deck from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('pitchdecks');
    if (saved) {
      const decks: PitchDeck[] = JSON.parse(saved);
      const found = decks.find(d => d.id === params.id);
      if (found) {
        setDeck(found);
      } else {
        router.push('/');
      }
    }
  }, [params.id, router]);

  const generateWithAI = async () => {
    if (!deck) return;
    const currentSlideData = deck.slides[currentSlide];
    setGenerating(true);
    const content = await generateSlideContent(currentSlideData.title, deck.name);
    if (content) {
      updateSlide('description', currentSlideData.description + (currentSlideData.description ? '\n\n' : '') + content);
    }
    setGenerating(false);
  };

  const exportToPDF = async () => {
    const response = await fetch('/api/export', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(deck),
    });

    const html = await response.text();
    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${deck.name}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Save deck to localStorage
  const saveDeck = (updatedDeck: PitchDeck) => {
    setSaving(true);
    const saved = localStorage.getItem('pitchdecks');
    if (saved) {
      const decks: PitchDeck[] = JSON.parse(saved);
      const index = decks.findIndex(d => d.id === updatedDeck.id);
      if (index !== -1) {
        decks[index] = updatedDeck;
        localStorage.setItem('pitchdecks', JSON.stringify(decks));
      }
    }
    setSaving(false);
  };

  const updateSlide = (field: keyof Slide, value: string) => {
    if (!deck) return;

    const updatedSlides = [...deck.slides];
    updatedSlides[currentSlide] = {
      ...updatedSlides[currentSlide],
      [field]: value
    };

    const updatedDeck = {
      ...deck,
      slides: updatedSlides,
      updatedAt: new Date()
    };

    setDeck(updatedDeck);
    saveDeck(updatedDeck);
  };

  if (!deck) {
    return <div className="text-center py-10">Loading...</div>;
  }

  const current = deck.slides[currentSlide];

  return (
    <div>
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">{deck.name}</h1>
        <div className="flex gap-2">
          {saving && <span className="text-gray-400 text-sm">Saving...</span>}
          <button
            onClick={exportToPDF}
            className="bg-green-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-green-700"
          >
            <Download size={16} />
            Export
          </button>
        </div>
      </div>

      {/* Slide Navigation */ }
  <div className="flex justify-between items-center mb-4">
    <button
      onClick={() => setCurrentSlide(Math.max(0, currentSlide - 1))}
      disabled={currentSlide === 0}
      className="p-2 rounded hover:bg-gray-100 disabled:opacity-50"
    >
      <ChevronLeft size={20} />
    </button>
    <span className="text-gray-600">
      Slide {currentSlide + 1} of {deck.slides.length}
    </span>
    <button
      onClick={() => setCurrentSlide(Math.min(deck.slides.length - 1, currentSlide + 1))}
      disabled={currentSlide === deck.slides.length - 1}
      className="p-2 rounded hover:bg-gray-100 disabled:opacity-50"
    >
      <ChevronRight size={20} />
    </button>
  </div>

  {/* Slide Editor */ }
      <div className="flex justify-end mb-2">
  <button
    onClick={generateWithAI}
    disabled={generating}
    className="flex items-center gap-2 text-sm bg-purple-50 text-purple-600 px-3 py-1 rounded hover:bg-purple-100 disabled:opacity-50"
  >
    <Sparkles size={14} />
    {generating ? 'Generating...' : 'Generate with AI'}
  </button>
</div>
      <div className="border rounded-lg p-6 bg-white shadow-sm">
        <div className="mb-4">
          <label className="block text-sm font-medium mb-1">Slide Title</label>
          <input
            type="text"
            value={current.title}
            onChange={(e) => updateSlide('title', e.target.value)}
            className="w-full border rounded-lg px-4 py-2 text-xl font-bold focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        
        <div className="mb-4">
          <label className="block text-sm font-medium mb-1">Content</label>
          <textarea
            value={current.description}
            onChange={(e) => updateSlide('description', e.target.value)}
            rows={8}
            className="w-full border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Describe your slide content..."
          />
        </div>
        
        <div className="bg-blue-50 p-4 rounded-lg mt-4">
  <p className="text-sm text-blue-800 font-medium mb-2">💡 Strategyzer Tip:</p>
  <p className="text-sm text-blue-700">
    {current.title === "Value Proposition" && "Focus on the jobs-to-be-done, pains, and gains your product addresses."}
    {current.title === "Customer Segments" && "Define distinct groups with common needs, behaviors, and attributes."}
    {current.title === "Channels" && "Consider awareness, evaluation, purchase, delivery, and after-sales channels."}
    {current.title === "Revenue Streams" && "Think about pricing mechanisms, transaction types, and recurring revenue models."}
    {current.title === "Key Resources" && "Identify physical, intellectual, human, and financial resources."}
    {current.title === "Key Activities" && "Focus on production, problem-solving, and platform/network activities."}
    {current.title === "Key Partnerships" && "Consider strategic alliances, joint ventures, and supplier relationships."}
    {current.title === "Cost Structure" && "Identify fixed vs. variable costs, economies of scale, and cost drivers."}
  </p>
</div>

        <div className="bg-gray-50 p-4 rounded-lg">
          <p className="text-sm text-gray-500">💡 Tip: Keep each slide focused on one key message.</p>
        </div>
      </div>
    </div>
  );
}