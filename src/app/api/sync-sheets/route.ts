import { NextResponse } from 'next/server';
import { google } from 'googleapis';

export async function POST(request: Request) {
  try {
    const { uid, email } = await request.json();

    if (!uid) {
      return NextResponse.json({ error: 'Missing UID' }, { status: 400 });
    }

    // Initialize the Google Sheets API client
    // Expects GOOGLE_CLIENT_EMAIL and GOOGLE_PRIVATE_KEY in env vars
    // Expects GOOGLE_SHEET_ID in env vars
    
    if (!process.env.GOOGLE_CLIENT_EMAIL || !process.env.GOOGLE_PRIVATE_KEY || !process.env.GOOGLE_SHEET_ID) {
        console.error("Missing Google Credentials in env");
        return NextResponse.json({ error: 'Server configuration error' }, { status: 500 });
    }

    const auth = new google.auth.GoogleAuth({
      credentials: {
        client_email: process.env.GOOGLE_CLIENT_EMAIL,
        // Handle newline characters in the private key if stored in env var
        private_key: process.env.GOOGLE_PRIVATE_KEY.replace(/\\n/g, '\n'),
      },
      scopes: ['https://www.googleapis.com/auth/spreadsheets'],
    });

    const sheets = google.sheets({ version: 'v4', auth });
    const sheetId = process.env.GOOGLE_SHEET_ID;

    // Fetch user progress from Firestore (Admin SDK would be used here in production)
    // For this demonstration, we are just appending a row to show the connection works
    
    // In a real scenario, you'd fetch the actual data here to sync
    // Example: const userDoc = await admin.firestore().collection('users').doc(uid).get()
    
    const timestamp = new Date().toISOString();
    
    // The data we want to append
    const values = [
      [timestamp, uid, email || 'unknown', 'Synced from Dashboard', 'Status: OK']
    ];

    // Append to the sheet
    // Assuming a sheet named "ProgressSync" exists, or we write to Sheet1
    await sheets.spreadsheets.values.append({
      spreadsheetId: sheetId,
      range: 'Sheet1!A:E', // Adjust range as needed
      valueInputOption: 'USER_ENTERED',
      requestBody: {
        values,
      },
    });

    return NextResponse.json({ status: 'success', message: 'Data synced to sheets' });
  } catch (error: any) {
    console.error('Error syncing to sheets:', error);
    return NextResponse.json(
      { error: 'Failed to sync to sheets', details: error.message },
      { status: 500 }
    );
  }
}
