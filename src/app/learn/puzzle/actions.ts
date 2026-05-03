'use server';

import { GoogleGenerativeAI } from '@google/generative-ai';
import { db } from '@/lib/firebaseAdmin';

// Initialize Gemini
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');
const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

export async function getTermDefinitions() {
  try {
    // Check cache first
    const cacheRef = db.collection('puzzleCache').doc('termMatch');
    const doc = await cacheRef.get();
    
    if (doc.exists) {
      const data = doc.data();
      if (data && data.pairs && data.pairs.length >= 8) {
        return data.pairs;
      }
    }

    // Generate with Gemini if not cached
    const prompt = `Generate 8 important election or voting related terms and their simple, concise definitions (max 15 words per definition).
Return ONLY a valid JSON array of objects with keys "term" and "definition". No markdown blocks or other text.
Example format: [{"term": "Ballot", "definition": "A document used to cast a vote."}]`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    let rawText = response.text() || "[]";
    // Clean markdown if present
    rawText = rawText.replace(/```json/g, '').replace(/```/g, '').trim();
    
    const pairs = JSON.parse(rawText);

    // Cache to Firestore
    await cacheRef.set({ pairs, updatedAt: new Date().toISOString() });

    return pairs;
  } catch (error) {
    console.error('Error generating terms:', error);
    // Fallback
    return [
      { term: "Incumbent", definition: "The current holder of a political office." },
      { term: "Constituency", definition: "A body of voters in a specified area who elect a representative." },
      { term: "Gerrymandering", definition: "Manipulating electoral boundaries to favor one party." },
      { term: "Primary", definition: "A preliminary election to select candidates." },
      { term: "Electoral College", definition: "A body of electors chosen to elect the President." },
      { term: "Bipartisan", definition: "Involving the agreement of two political parties." },
      { term: "Filibuster", definition: "Prolonged speech that obstructs progress in a legislative assembly." },
      { term: "Lobbying", definition: "Seeking to influence a politician or public official on an issue." },
    ];
  }
}

export async function generateClozeParagraph() {
  try {
    const prompt = `Write a short, educational paragraph (3-4 sentences) about a fictional but realistic election scenario. 
Choose 4 key election terms in the paragraph and replace them with blanks (represented as "_____").
Return ONLY a JSON object with two keys:
1. "paragraph": The text with "_____" where the blanks are.
2. "blanks": An array of objects, each containing:
   - "correct": The correct term for that blank.
   - "options": An array of 4 options (including the correct one) for a dropdown.
   - "explanation": A short explanation of why the correct term is right.
Do not include markdown blocks.`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    let rawText = response.text() || "{}";
    rawText = rawText.replace(/```json/g, '').replace(/```/g, '').trim();
    
    return JSON.parse(rawText);
  } catch (error) {
    console.error('Error generating cloze:', error);
    // Fallback
    return {
      paragraph: "During the election, citizens went to the _____ to cast their vote. The _____ who currently held the office was running for re-election. After the polls closed, officials began to count the _____. The final _____ would determine the winner.",
      blanks: [
        { correct: "polls", options: ["polls", "market", "office", "park"], explanation: "Polls are places where people go to vote." },
        { correct: "incumbent", options: ["challenger", "incumbent", "mayor", "citizen"], explanation: "An incumbent is the current holder of an office." },
        { correct: "ballots", options: ["ballots", "receipts", "tickets", "cards"], explanation: "Ballots are the documents used to record votes." },
        { correct: "results", options: ["results", "polls", "debates", "campaigns"], explanation: "The election results determine who wins the office." }
      ]
    };
  }
}
