import { NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

export async function POST(request: Request) {
  try {
    const { topic } = await request.json();
    if (!topic) {
      return NextResponse.json({ error: 'Topic is required' }, { status: 400 });
    }

    let model;
    model = genAI.getGenerativeModel({ 
      model: 'gemini-1.5-flash',
      generationConfig: { responseMimeType: "application/json" }
    });

    const prompt = `Create a mind map for the topic: "${topic}". 
      Return up to 20 nodes maximum.
      The root node should be the topic itself, with type "root" and color "#8B5CF6" (purple).
      Major subtopics should have type "branch" and color "#14B8A6" (teal).
      Specific details/examples should have type "leaf" and color "#9CA3AF" (gray).
      
      Return valid JSON following this structure:
      {
        "nodes": [
          { "id": "1", "label": "Topic Name", "type": "root", "color": "#8B5CF6" },
          ...
        ],
        "edges": [
          { "source": "1", "target": "2" },
          ...
        ]
      }`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    const data = JSON.parse(text || "{}");
    return NextResponse.json(data);
  } catch (error: any) {
    console.error("Mind map generation error details:", error);
    return NextResponse.json({ error: 'Failed to generate mind map', details: error.message }, { status: 500 });
  }
}
