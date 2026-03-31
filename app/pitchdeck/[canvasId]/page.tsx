'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Download, ArrowLeft } from 'lucide-react';

interface Slide {
    title: string;
    content: string;
    notes?: string;
}

export default function PitchDeckPage() {
    const params = useParams();
    const router = useRouter();
    const [canvas, setCanvas] = useState<any>(null);
    const [slides, setSlides] = useState<Slide[]>([]);
    const [loading, setLoading] = useState(true);
    const [generating, setGenerating] = useState(false);

    // Load canvas data
    useEffect(() => {
        const saved = localStorage.getItem('strategyzer_canvases');
        if (saved) {
            const canvases = JSON.parse(saved);
            const found = canvases.find((c: any) => c.id === params.canvasId);
            if (found) {
                setCanvas(found);
                // Generate slides from canvas data immediately
                generateSlidesFromCanvas(found);
            } else {
                router.push('/');
            }
        }
        setLoading(false);
    }, [params.canvasId, router]);

    // Generate slides directly from canvas data (no AI needed)
    const generateSlidesFromCanvas = (canvasData: any) => {
        setGenerating(true);

        const sections = canvasData.sections || {};

        // Helper to get content from a section
        const getSectionContent = (sectionName: string) => {
            const section = sections[sectionName];
            if (section && section.notes && section.notes.length > 0) {
                return section.notes.map((note: any) => note.content).join('\n\n');
            }
            return '';
        };

        const generatedSlides: Slide[] = [
            {
                title: "Problem Statement",
                content: getSectionContent('valuePropositions') ||
                    "Customers face significant challenges in their daily operations that current solutions don't adequately address.",
                notes: "Highlight the pain points your target customers experience daily."
            },
            {
                title: "Our Solution",
                content: getSectionContent('keyActivities') ||
                    "We deliver innovative solutions that solve customer problems efficiently and effectively.",
                notes: "Explain how your product/service solves the identified problems."
            },
            {
                title: "Market Opportunity",
                content: getSectionContent('customerSegments') ||
                    "Targeting a large, growing market with significant unmet needs.",
                notes: "Show market size, growth rate, and target demographics."
            },
            {
                title: "Business Model",
                content: getSectionContent('revenueStreams') ||
                    "Multiple revenue streams including subscriptions, licensing, and services.",
                notes: "Explain how you generate revenue and your pricing strategy."
            },
            {
                title: "Go-to-Market Strategy",
                content: getSectionContent('channels') ||
                    "Multi-channel approach including direct sales, partnerships, and digital marketing.",
                notes: "How you'll acquire customers and scale distribution."
            },
            {
                title: "Competitive Advantage",
                content: getSectionContent('keyPartnerships') ||
                    "Unique technology, strategic partnerships, and domain expertise create sustainable moat.",
                notes: "What makes you different and defensible."
            },
            {
                title: "Financial Projections",
                content: getSectionContent('costStructure') ||
                    "Projecting strong growth with improving margins over 3 years.",
                notes: "Show revenue, costs, and profitability timeline."
            },
            {
                title: "Our Team",
                content: "Experienced founders with complementary skills and proven track record.",
                notes: "Highlight key team members and their achievements."
            },
            {
                title: "Investment Ask",
                content: "Seeking funding to accelerate growth, expand team, and scale operations.",
                notes: "Specify amount and use of funds."
            },
            {
                title: "Timeline & Milestones",
                content: "Clear roadmap with key milestones over next 12-18 months.",
                notes: "Show product, customer, and revenue milestones."
            }
        ];

        setSlides(generatedSlides);
        setGenerating(false);
    };

    // Export as HTML/PDF
    const exportToPDF = () => {
        const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>${canvas?.name || 'Pitch Deck'}</title>
        <style>
          body { font-family: 'Segoe UI', Arial, sans-serif; margin: 0; padding: 20px; background: white; }
          .slide { page-break-after: always; margin-bottom: 50px; padding: 40px; border-bottom: 1px solid #eee; }
          h1 { color: #2563eb; font-size: 32px; margin-bottom: 20px; }
          h2 { font-size: 24px; color: #1f2937; margin-bottom: 20px; }
          p { line-height: 1.6; color: #374151; font-size: 16px; }
          .content { margin-top: 30px; }
          .slide-number { color: #9ca3af; font-size: 12px; margin-top: 40px; }
          .slide {
            background: linear-gradient(135deg, #fff 0%, #f8fafc 100%);
            border-radius: 8px;
            box-shadow: 0 4px 6px rgba(0,0,0,0.1);
          }
          h1 {
            background: linear-gradient(135deg, #2563eb, #1e40af);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
          }
        </style>
      </head>
      <body>
        <h1>${canvas?.name || 'Business Pitch'}</h1>
        ${slides.map((slide, idx) => `
          <div class="slide">
            <h2>${idx + 1}. ${slide.title}</h2>
            <div class="content">
              ${slide.content.replace(/\n/g, '<br/>')}
            </div>
            <div class="slide-number">Slide ${idx + 1} of ${slides.length}</div>
          </div>
        `).join('')}
      </body>
      </html>
    `;

        const blob = new Blob([html], { type: 'text/html' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${canvas?.name || 'pitch-deck'}.html`;
        a.click();
        URL.revokeObjectURL(url);
    };

    if (loading) {
        return <div className="text-center py-10">Loading...</div>;
    }

    if (!canvas) {
        return <div className="text-center py-10">Canvas not found</div>;
    }

    return (
        <div className="max-w-4xl mx-auto p-4">
            {/* Header */}
            <div className="flex justify-between items-center mb-6">
                <div>
                    <button
                        onClick={() => router.back()}
                        className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-2"
                    >
                        <ArrowLeft size={20} />
                        Back to Canvas
                    </button>
                    <h1 className="text-2xl font-bold">Pitch Deck Generator</h1>
                    <p className="text-gray-600">From: {canvas.name}</p>
                </div>
                <button
                    onClick={exportToPDF}
                    className="bg-green-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-green-700"
                >
                    <Download size={16} />
                    Export PDF
                </button>
            </div>

            {/* Generating Indicator */}
            {generating && (
                <div className="bg-blue-50 p-4 rounded-lg mb-4">
                    <p className="text-blue-600">Generating your pitch deck from canvas data...</p>
                </div>
            )}

            {/* Slides */}
            <div className="space-y-6">
                {slides.map((slide, idx) => (
                    <div key={idx} className="border rounded-lg p-6 bg-white shadow-sm">
                        <div className="flex justify-between items-start mb-4">
                            <h2 className="text-xl font-semibold text-blue-600">
                                Slide {idx + 1}: {slide.title}
                            </h2>
                            <span className="text-xs text-gray-400">{idx + 1}/{slides.length}</span>
                        </div>
                        <div className="prose max-w-none">
                            <p className="whitespace-pre-wrap">{slide.content}</p>
                        </div>
                        {slide.notes && (
                            <div className="mt-4 p-3 bg-gray-50 rounded text-sm text-gray-600">
                                <span className="font-medium">Presenter Notes:</span> {slide.notes}
                            </div>
                        )}
                    </div>
                ))}
            </div>

            {/* Empty State */}
            {slides.length === 0 && !generating && (
                <div className="text-center py-12">
                    <p className="text-gray-500">No slides generated yet.</p>
                    <button
                        onClick={() => generateSlidesFromCanvas(canvas)}
                        className="mt-4 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                    >
                        Generate Pitch Deck
                    </button>
                </div>
            )}
        </div>
    );
}