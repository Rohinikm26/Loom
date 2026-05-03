import { NextResponse } from 'next/server';
import { google } from 'googleapis';

export async function POST(request: Request) {
  try {
    const { uid, name, xp, badgesCount, imageData, imageUrl, title, accessToken } = await request.json();

    // Check if this is the "Share Progress" request
    if (uid && imageData) {
      if (!process.env.GOOGLE_CLIENT_EMAIL || !process.env.GOOGLE_PRIVATE_KEY) {
          console.error("Missing Google Credentials in env");
          return NextResponse.json({ error: 'Server configuration error' }, { status: 500 });
      }

      const auth = new google.auth.GoogleAuth({
        credentials: {
          client_email: process.env.GOOGLE_CLIENT_EMAIL,
          private_key: process.env.GOOGLE_PRIVATE_KEY.replace(/\\n/g, '\n'),
        },
        scopes: ['https://www.googleapis.com/auth/presentations', 'https://www.googleapis.com/auth/drive'],
      });

      const slides = google.slides({ version: 'v1', auth });

      // 1. Create a new presentation
      const presentation = await slides.presentations.create({
        requestBody: {
          title: `${name}'s Loom Progress Report`,
        },
      });

      const presentationId = presentation.data.presentationId;
      if (!presentationId) throw new Error("Failed to create presentation");

      // Note: The default slide created is a Title slide which has specific placeholders.
      // We will just do a simple replaceAllText to put data in there.
      const alterRequests = [
         {
              replaceAllText: {
                  containsText: { text: 'Click to add title', matchCase: false },
                  replaceText: `${name}'s Progress`
              }
         },
         {
              replaceAllText: {
                  containsText: { text: 'Click to add subtitle', matchCase: false },
                  replaceText: `Total XP: ${xp} | Badges: ${badgesCount}`
              }
         }
      ];

      await slides.presentations.batchUpdate({
        presentationId,
        requestBody: {
          requests: alterRequests,
        },
      });

      return NextResponse.json({ 
          status: 'success', 
          presentationId,
          message: 'Presentation created (Image omitted due to URL requirement)'
      });
    }

    // Handle existing visual learning infographic request
    if (!imageUrl || !accessToken) {
      return NextResponse.json({ error: 'Image URL and Access Token are required' }, { status: 400 });
    }

    const auth = new google.auth.OAuth2();
    auth.setCredentials({ access_token: accessToken });

    const slides = google.slides({ version: 'v1', auth });

    // Create a new presentation
    const presentation = await slides.presentations.create({
      requestBody: {
        title: title || 'Election Infographic',
      },
    });

    const presentationId = presentation.data.presentationId;
    const pageId = presentation.data.slides?.[0]?.objectId;

    if (!presentationId || !pageId) {
      throw new Error('Failed to create presentation');
    }

    // Insert the image onto the first slide
    await slides.presentations.batchUpdate({
      presentationId,
      requestBody: {
        requests: [
          {
            createImage: {
              url: imageUrl,
              elementProperties: {
                pageObjectId: pageId,
                size: {
                  height: { magnitude: 3000000, unit: 'EMU' }, // ~3 inches
                  width: { magnitude: 3000000, unit: 'EMU' },
                },
                transform: {
                  scaleX: 1,
                  scaleY: 1,
                  translateX: 400000,
                  translateY: 400000,
                  unit: 'EMU',
                },
              },
            },
          },
        ],
      },
    });

    return NextResponse.json({
      success: true,
      presentationId,
      url: `https://docs.google.com/presentation/d/${presentationId}/edit`,
    });
  } catch (error: any) {
    console.error('Google Slides Error:', error.message || error);
    return NextResponse.json({ error: 'Failed to create Google Slides presentation' }, { status: 500 });
  }
}
