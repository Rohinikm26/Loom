import { NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

export async function POST(request: Request) {
  try {
    const { topic, concept } = await request.json();
    if (!concept) {
      return NextResponse.json({ error: 'Concept is required' }, { status: 400 });
    }

    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash-latest' });

    const result = await model.generateContent(
      `In the context of the election topic "${topic}", explain the concept "${concept}" in exactly 3 sentences. Keep it clear and educational.`
    );
    const response = await result.response;
    const text = response.text();

    return NextResponse.json({ explanation: text });
  } catch (error: any) {
    console.error("Explanation generation error details:", error);
    return NextResponse.json({ error: 'Failed to generate explanation', details: error.message }, { status: 500 });
  }
}
