import { CanvasSections } from './types';

export async function generateCanvasContent(
  sectionTitle: string,
  canvasContext: string
): Promise<{ title: string; description: string }> {
  try {
    const response = await fetch('/api/ai/generate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        sectionTitle,
        canvasContext,
      }),
    });

    if (!response.ok) {
      throw new Error('AI generation failed');
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error generating AI content:', error);
    // Fallback content
    return {
      title: 'Suggested ' + sectionTitle,
      description: 'The AI was unable to generate content. Please try again or add manually.'
    };
  }
}

export function formatCanvasForContext(sections: CanvasSections): string {
  let context = 'Current Business Model Canvas:\n';
  
  const sectionMap: Record<string, keyof CanvasSections> = {
    'Key Partners': 'keyPartners',
    'Key Activities': 'keyActivities',
    'Key Resources': 'keyResources',
    'Value Propositions': 'valuePropositions',
    'Customer Relationships': 'customerRelationships',
    'Channels': 'channels',
    'Customer Segments': 'customerSegments',
    'Cost Structure': 'costStructure',
    'Revenue Streams': 'revenueStreams',
  };

  for (const [title, key] of Object.entries(sectionMap)) {
    const notes = sections[key];
    if (notes.length > 0) {
      context += `- ${title}: ${notes.map(n => n.title).join(', ')}\n`;
    }
  }

  return context;
}