import { NextResponse } from 'next/server';

export async function GET() {
    return NextResponse.json({ status: 'API is reachable via GET' });
}

export async function POST(req: Request) {
    try {
        // Log the request to help debugging
        console.log('AI Route POST reached');
        const body = await req.json();
        const { prompt } = body;
        
        return NextResponse.json({ 
            suggestion: "Test Suggestion: " + (prompt ? prompt.substring(0, 20) : "no prompt") 
        });
    } catch (e: any) {
        console.error('AI Route Test Error:', e);
        return NextResponse.json({ error: e.message || 'Test Error' }, { status: 500 });
    }
}
