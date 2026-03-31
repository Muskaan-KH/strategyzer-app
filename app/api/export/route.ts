import { NextResponse } from 'next/server';
import { PitchDeck } from '@/lib/types';

export async function POST(request: Request) {
  try {
    const deck: PitchDeck = await request.json();
    
    // For now, return HTML that can be printed
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>${deck.name}</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 0; padding: 20px; }
          .slide { page-break-after: always; margin-bottom: 40px; border-bottom: 1px solid #eee; padding-bottom: 40px; }
          h1 { color: #2563eb; font-size: 24px; }
          h2 { font-size: 20px; margin-top: 20px; }
          p { line-height: 1.6; }
        </style>
      </head>
      <body>
        <h1>${deck.name}</h1>
        ${deck.slides.map(slide => `
          <div class="slide">
            <h2>${slide.title}</h2>
            <p>${slide.description.replace(/\n/g, '<br/>')}</p>
          </div>
        `).join('')}
      </body>
      </html>
    `;
    
    return new NextResponse(html, {
      headers: {
        'Content-Type': 'text/html',
      },
    });
  } catch (error) {
    return NextResponse.json({ error: 'Export failed' }, { status: 500 });
  }
}