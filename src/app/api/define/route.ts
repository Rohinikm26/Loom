import { NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

export async function POST(req: Request) {
  try {
    const { term } = await req.json();

    if (!term) {
      return NextResponse.json({ error: 'Term is required' }, { status: 400 });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: 'Gemini API key not configured' },
        { status: 500 }
      );
    }

    // 1. Fetch Definition from Gemini 1.5 Flash
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    
    const prompt = `Provide a simple, one-paragraph definition for the election-related term "${term}". Keep it concise and easy to understand for a general audience.`;
    
    const result = await model.generateContent(prompt);
    const definition = result.response.text().trim();

    // 2. Fetch Wikipedia Read More Link
    let wikiUrl = `https://en.wikipedia.org/wiki/${encodeURIComponent(term)}`;
    try {
      const wikiRes = await fetch(
        `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(term)}`
      );
      if (wikiRes.ok) {
        const wikiData = await wikiRes.json();
        if (wikiData.content_urls && wikiData.content_urls.desktop) {
          wikiUrl = wikiData.content_urls.desktop.page;
        }
      }
    } catch (wikiError) {
      console.error('Error fetching Wikipedia link:', wikiError);
      // Fallback to the constructed URL
    }

    return NextResponse.json({ definition, wikiUrl });
  } catch (error) {
    console.error('Define route error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
