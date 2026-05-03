import { NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

export async function POST(request: Request) {
  try {
    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json({ error: 'GEMINI_API_KEY is not configured' }, { status: 500 });
    }

    const { title, description } = await request.json();

    if (!title && !description) {
      return NextResponse.json({ error: 'Title or description is required' }, { status: 400 });
    }

    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    
    const prompt = `
      You are an expert civic educator. Summarize the following video about the Indian Election process into exactly 5 concise, easy-to-understand bullet points. Keep each point brief.

      Video Title: ${title || 'N/A'}
      Video Description: ${description || 'N/A'}
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const summary = response.text();
    
    if (!summary) {
      return NextResponse.json({ error: 'Failed to generate summary text' }, { status: 500 });
    }
    
    // Parse into an array of strings (bullet points)
    const bullets = summary
        .split('\n')
        .map(line => line.replace(/^[\s*\-•]+/, '').trim())
        .filter(line => line.length > 0)
        .slice(0, 5);

    return NextResponse.json({ summary: bullets });
  } catch (error: any) {
    console.error('Gemini Summary Error:', error.message || error);
    return NextResponse.json({ error: 'Failed to generate summary' }, { status: 500 });
  }
}
