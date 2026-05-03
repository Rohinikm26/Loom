/**
 * @jest-environment node
 */
import { POST } from '@/app/api/sync-sheets/route';
import { google } from 'googleapis';

jest.mock('googleapis');

describe('/api/sync-sheets Route', () => {
  const mockAppend = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    
    // Mock google.auth.GoogleAuth
    (google.auth.GoogleAuth as unknown as jest.Mock).mockImplementation(() => ({
      getClient: jest.fn(),
    }));

    // Mock google.sheets
    (google.sheets as jest.Mock).mockReturnValue({
      spreadsheets: {
        values: {
          append: mockAppend,
        },
      },
    });

    process.env.GOOGLE_CLIENT_EMAIL = 'test@example.com';
    process.env.GOOGLE_PRIVATE_KEY = 'test-key';
    process.env.GOOGLE_SHEET_ID = 'sheet-123';
  });

  afterEach(() => {
    delete process.env.GOOGLE_CLIENT_EMAIL;
    delete process.env.GOOGLE_PRIVATE_KEY;
    delete process.env.GOOGLE_SHEET_ID;
  });

  it('returns 400 if UID is missing', async () => {
    const request = new Request('http://localhost:3000/api/sync-sheets', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'test@test.com' }),
    });

    const response = await POST(request);
    expect(response.status).toBe(400);
  });

  it('appends row and returns success', async () => {
    mockAppend.mockResolvedValueOnce({ status: 200 });

    const request = new Request('http://localhost:3000/api/sync-sheets', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ uid: 'user-123', email: 'test@test.com' }),
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.status).toBe('success');

    // Assert that the append method was called
    expect(mockAppend).toHaveBeenCalledTimes(1);
    const appendArgs = mockAppend.mock.calls[0][0];
    expect(appendArgs.spreadsheetId).toBe('sheet-123');
    expect(appendArgs.requestBody.values[0][1]).toBe('user-123');
    expect(appendArgs.requestBody.values[0][2]).toBe('test@test.com');
  });
});
