import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const { sectionTitle, canvasContext } = await req.json();
    const token = process.env.NEXT_PUBLIC_HF_TOKEN;

    if (!token) {
      return NextResponse.json({ error: 'AI Token not configured' }, { status: 500 });
    }

    const prompt = `
[INST] You are an expert business model strategist. Based on the following business context, generate a single concise and creative idea for the "${sectionTitle}" section of a Business Model Canvas.
    
Business Context:
${canvasContext}

Your response must be in JSON format with exactly two fields:
"title": A short, impactful header for the idea (max 5 words)
"description": A brief explanation of why this fits and how it works (1-2 sentences)

Example:
{
  "title": "Subscription-Based Premium Model",
  "description": "Generate recurring revenue by offering exclusive features to high-value users."
}
[/INST]
`;

    const response = await fetch(
      'https://api-inference.huggingface.co/models/mistralai/Mistral-7B-Instruct-v0.2',
      {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        method: 'POST',
        body: JSON.stringify({
          inputs: prompt,
          parameters: {
            max_new_tokens: 200,
            temperature: 0.7,
            return_full_text: false
          }
        }),
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error('HF API Error:', errorText);
      throw new Error('Hugging Face API failed');
    }

    const result = await response.json();
    const generatedText = result[0]?.generated_text || '';
    
    // Attempt to extract JSON from the text
    const jsonMatch = generatedText.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return NextResponse.json(JSON.parse(jsonMatch[0]));
    }

    return NextResponse.json({
      title: 'New Strategy Idea',
      description: 'Explore new ways to optimize your business model.'
    });

  } catch (error) {
    console.error('API Route Error:', error);
    return NextResponse.json({ 
      title: 'Collaboration Opportunity',
      description: 'Identify potential partners to expand your market reach.'
    }, { status: 200 }); // Return fallback with 200 to simplify frontend handling
  }
}
