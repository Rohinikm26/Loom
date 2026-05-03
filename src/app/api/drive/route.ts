import { NextResponse } from 'next/server';
import { google } from 'googleapis';

export async function POST(request: Request) {
  try {
    const { data, accessToken, filename } = await request.json();
    if (!accessToken || !data) {
      return NextResponse.json({ error: 'Missing access token or data' }, { status: 400 });
    }

    const oauth2Client = new google.auth.OAuth2();
    oauth2Client.setCredentials({ access_token: accessToken });

    const drive = google.drive({ version: 'v3', auth: oauth2Client });

    const fileMetadata = {
      name: filename || 'MindMap.loom',
      mimeType: 'application/json',
    };
    const media = {
      mimeType: 'application/json',
      body: JSON.stringify(data),
    };

    const file = await drive.files.create({
      requestBody: fileMetadata,
      media: media,
      fields: 'id, webViewLink',
    });

    if (!file.data) {
      throw new Error("Failed to upload file");
    }

    return NextResponse.json({ link: file.data.webViewLink, id: file.data.id });
  } catch (error) {
    console.error("Drive upload error:", error);
    return NextResponse.json({ error: 'Failed to upload to Google Drive' }, { status: 500 });
  }
}
