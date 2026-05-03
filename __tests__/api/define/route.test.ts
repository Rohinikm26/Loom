/**
 * @jest-environment node
 */
import { POST } from '@/app/api/define/route';
import { GoogleGenerativeAI } from '@google/generative-ai';

jest.mock('@google/generative-ai');

describe('/api/define Route', () => {
  const mockGenerateContent = jest.fn();
  
  beforeEach(() => {
    jest.clearAllMocks();
    
    // Mock GoogleGenerativeAI
    (GoogleGenerativeAI as jest.Mock).mockImplementation(() => ({
      getGenerativeModel: () => ({
        generateContent: mockGenerateContent,
      }),
    }));

    // Mock global fetch for Wikipedia
    global.fetch = jest.fn();

    process.env.GEMINI_API_KEY = 'test-api-key';
  });

  afterEach(() => {
    delete process.env.GEMINI_API_KEY;
  });

  it('returns a definition and wiki URL on success', async () => {
    const mockDefinition = 'A mock definition of the term.';
    mockGenerateContent.mockResolvedValueOnce({
      response: {
        text: () => mockDefinition,
      },
    });

    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        content_urls: { desktop: { page: 'https://en.wikipedia.org/wiki/TestTerm' } },
      }),
    });

    const request = new Request('http://localhost:3000/api/define', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ term: 'TestTerm' }),
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.definition).toBe(mockDefinition);
    expect(data.wikiUrl).toBe('https://en.wikipedia.org/wiki/TestTerm');
  });

  it('returns 400 if term is missing', async () => {
    const request = new Request('http://localhost:3000/api/define', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });

    const response = await POST(request);
    expect(response.status).toBe(400);
  });
});
