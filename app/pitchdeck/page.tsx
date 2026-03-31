'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { 
  Download, Image as ImageIcon, ChevronLeft, Layout, 
  Presentation, Users, Zap, Target, BarChart3, TrendingUp, 
  Layers, Rocket, Clock, Wallet, HelpCircle, FileSearch
} from 'lucide-react';
import { StrategyzerCanvas, CanvasSections, Slide } from '@/lib/types';

const SLIDE_TEMPLATES = [
  { id: 'problem', title: 'Problem Statement', icon: <Target className="text-red-500" />, source: 'valuePropositions' },
  { id: 'solution', title: 'Our Solution', icon: <Zap className="text-yellow-500" />, source: 'keyActivities' },
  { id: 'market', title: 'Market Opportunity', icon: <Users className="text-blue-500" />, source: 'customerSegments' },
  { id: 'businessModel', title: 'Business Model', icon: <BarChart3 className="text-green-500" />, source: 'revenueStreams' },
  { id: 'gtm', title: 'Go-to-Market Strategy', icon: <Rocket className="text-purple-500" />, source: 'channels' },
  { id: 'advantage', title: 'Competitive Advantage', icon: <Layers className="text-orange-500" />, source: 'keyPartners' },
  { id: 'financials', title: 'Financial Projections', icon: <TrendingUp className="text-emerald-500" />, source: 'costStructure' },
  { id: 'team', title: 'The Core Team', icon: <Users className="text-indigo-500" />, source: 'keyResources' },
  { id: 'investment', title: 'Investment Ask', icon: <Wallet className="text-pink-500" />, source: null },
  { id: 'timeline', title: 'Roadmap & Milestones', icon: <Clock className="text-cyan-500" />, source: null },
];

export default function PitchDeckGenerator() {
  const [canvases, setCanvases] = useState<StrategyzerCanvas[]>([]);
  const [selectedCanvasId, setSelectedCanvasId] = useState<string>('');
  const [slides, setSlides] = useState<Slide[]>([]);
  const [isGenerated, setIsGenerated] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('strategyzer_canvases');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setCanvases(parsed);
        if (parsed.length > 0) setSelectedCanvasId(parsed[0].id);
      } catch (e) {
        console.error('Failed to load canvases', e);
      }
    }
  }, []);

  const selectedCanvas = useMemo(() => 
    canvases.find(c => c.id === selectedCanvasId) || null,
  [canvases, selectedCanvasId]);

  const generateSlides = () => {
    if (!selectedCanvas) return;

    const newSlides: Slide[] = SLIDE_TEMPLATES.map(template => {
      let content: string[] = [];
      
      if (template.source) {
        const notes = selectedCanvas.sections[template.source as keyof CanvasSections];
        content = notes.length > 0 
          ? notes.map(n => n.title + ': ' + n.description)
          : ['Identify key elements in your Business Model Canvas to populate this slide.'];
      } else {
        // Fallback for non-canvas slides
        if (template.id === 'investment') {
          content = [
            'Seeking $X in Seed/Series A funding',
            'Utilization of funds: 40% Product, 30% Marketing, 30% Operations',
            'Projected 18-month runway'
          ];
        } else if (template.id === 'timeline') {
          content = [
            'Q1: MVP Launch & Private Beta',
            'Q2: Strategic Partnerships & User Acquisition',
            'Q3: Scale Operations & International Expansion'
          ];
        }
      }

      return {
        title: template.title,
        content,
        type: template.id
      };
    });

    setSlides(newSlides);
    setIsGenerated(true);
  };

  const exportPDF = () => {
    window.print();
  };

  return (
    <div className="min-h-screen py-10">
      {/* Configuration Header */}
      <div className="max-w-4xl mx-auto mb-12 no-print">
        <div className="bg-white p-8 rounded-3xl shadow-xl shadow-blue-50/50 border border-blue-50">
          <div className="flex items-center gap-4 mb-6">
            <div className="p-3 bg-blue-600 text-white rounded-2xl">
              <Presentation size={28} />
            </div>
            <div>
              <h1 className="text-3xl font-black text-gray-900 tracking-tight">Pitch Deck Generator</h1>
              <p className="text-gray-500 font-medium">Transform your business model into a fundraising deck.</p>
            </div>
          </div>

          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <label className="block text-sm font-bold text-gray-700 mb-2 ml-1">Select Strategy Canvas</label>
              <select 
                value={selectedCanvasId}
                onChange={(e) => setSelectedCanvasId(e.target.value)}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3.5 focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all appearance-none cursor-pointer font-medium"
              >
                {canvases.length === 0 ? (
                  <option value="">No canvases available</option>
                ) : (
                  canvases.map(c => <option key={c.id} value={c.id}>{c.name}</option>)
                )}
              </select>
            </div>
            <div className="flex items-end">
              <button 
                onClick={generateSlides}
                disabled={!selectedCanvasId}
                className="w-full md:w-auto bg-gray-900 text-white px-8 py-3.5 rounded-xl hover:bg-black transition-all font-bold shadow-lg shadow-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Generate Slides
              </button>
            </div>
          </div>
        </div>
      </div>

      {!isGenerated ? (
        <div className="max-w-4xl mx-auto text-center py-20 bg-gray-50/50 rounded-3xl border-2 border-dashed border-gray-200 no-print">
          <div className="bg-white w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm">
            <Layout size={40} className="text-gray-300" />
          </div>
          <h2 className="text-xl font-bold text-gray-400">Select a canvas to begin generation</h2>
          <p className="text-gray-400 mt-2">We'll automatically map your strategy boxes to 10 professional slides.</p>
        </div>
      ) : (
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex justify-between items-center mb-8 no-print">
            <h2 className="text-2xl font-black text-gray-900">Deck Preview</h2>
            <button 
              onClick={exportPDF}
              className="flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-xl hover:bg-blue-700 transition-all font-bold shadow-lg shadow-blue-100"
            >
              <Download size={20} />
              Export Deck to PDF
            </button>
          </div>

          {/* Slides Grid */}
          <div id="deck-print-area" className="space-y-12">
            {slides.map((slide, index) => (
              <div 
                key={index} 
                className="slide-container bg-white aspect-[16/9] w-full rounded-[2.5rem] p-16 shadow-2xl flex flex-col justify-between border border-gray-100 relative overflow-hidden page-break"
              >
                {/* Decorative Background */}
                <div className="absolute top-0 right-0 w-64 h-64 bg-blue-50/50 rounded-full -mr-32 -mt-32" />
                <div className="absolute bottom-0 left-0 w-48 h-48 bg-gray-50/50 rounded-full -ml-24 -mb-24" />

                <div className="relative z-10">
                  <div className="flex items-center gap-4 mb-10">
                    <div className="w-16 h-16 bg-gray-900 rounded-2xl flex items-center justify-center text-white text-3xl shadow-xl shadow-gray-200">
                      {SLIDE_TEMPLATES[index].icon}
                    </div>
                    <div>
                      <span className="text-sm font-black text-blue-600 uppercase tracking-widest block mb-1">Slide {index + 1}</span>
                      <h3 className="text-5xl font-black text-gray-900 tracking-tight">{slide.title}</h3>
                    </div>
                  </div>

                  <div className="space-y-6 max-w-4xl">
                    {slide.content.map((item, i) => (
                      <div key={i} className="flex gap-6 items-start">
                        <div className="w-4 h-4 rounded-full bg-blue-600 mt-3 flex-shrink-0" />
                        <p className="text-2xl font-medium text-gray-700 leading-snug">
                          {item}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="relative z-10 flex justify-between items-end">
                  <div className="flex items-center gap-2 text-gray-400 font-bold tracking-tight">
                    <span className="w-8 h-1 bg-blue-600" />
                    STRATEGYZER SUITE
                  </div>
                  <div className="text-gray-300 font-black text-4xl">0{index + 1}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Persistence and Empty States Handling */}
      {canvases.length === 0 && (
        <div className="fixed bottom-10 left-1/2 -translate-x-1/2 no-print animate-bounce">
          <div className="bg-red-500 text-white px-6 py-3 rounded-full shadow-2xl flex items-center gap-2 font-bold">
            <HelpCircle size={20} />
            No canvases found! Go to Business Canvas first.
          </div>
        </div>
      )}

      <style jsx global>{`
        @media print {
          body { background: white !important; margin: 0; padding: 0; }
          .no-print { display: none !important; }
          #deck-print-area { margin: 0; padding: 0; display: block !important; }
          .slide-container { 
            width: 100vw !important; 
            height: 100vh !important; 
            margin: 0 !important; 
            padding: 80px !important;
            border: none !important;
            border-radius: 0 !important;
            box-shadow: none !important;
            page-break-after: always;
            box-sizing: border-box;
            background: white !important;
            display: flex !important;
            flex-direction: column !important;
            justify-content: space-between !important;
          }
          .slide-container * { color: black !important; }
          .bg-blue-50, .bg-gray-50 { display: none; }
          .bg-gray-900 { background-color: #000 !important; }
          .text-blue-600 { color: #2563eb !important; }
          .bg-blue-600 { background-color: #2563eb !important; }
        }
        @page {
          size: 1600px 900px;
          margin: 0;
        }
        .page-break {
          page-break-after: always;
        }
      `}</style>
    </div>
  );
}