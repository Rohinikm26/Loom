import { NextResponse } from 'next/server';
import { google } from 'googleapis';

export async function POST(request: Request) {
  try {
    const { userId, game, score, timestamp } = await request.json();

    if (!userId || !game || score === undefined || !timestamp) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Google Sheets setup
    // For this to work, GOOGLE_SHEETS_CREDENTIALS must be a JSON string of your service account key
    // and GOOGLE_SHEET_ID must be the ID of your Google Sheet.
    if (!process.env.GOOGLE_SHEETS_CREDENTIALS || !process.env.GOOGLE_SHEET_ID) {
        console.warn('Google Sheets credentials not configured. Skipping export.');
        return NextResponse.json({ success: true, warning: 'Credentials missing, export skipped.' });
    }

    const credentials = JSON.parse(process.env.GOOGLE_SHEETS_CREDENTIALS);
    const auth = new google.auth.GoogleAuth({
      credentials,
      scopes: ['https://www.googleapis.com/auth/spreadsheets'],
    });

    const sheets = google.sheets({ version: 'v4', auth });
    
    // We assume the first sheet is called "Sheet1" and we append to it.
    await sheets.spreadsheets.values.append({
      spreadsheetId: process.env.GOOGLE_SHEET_ID,
      range: 'Sheet1!A:D',
      valueInputOption: 'USER_ENTERED',
      requestBody: {
        values: [[userId, game, score, timestamp]],
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error appending to Sheets:', error);
    return NextResponse.json({ error: 'Failed to append to Sheets' }, { status: 500 });
  }
}
