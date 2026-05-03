import * as admin from 'firebase-admin';

const hasCredentials = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID && 
                       process.env.FIREBASE_CLIENT_EMAIL && 
                       process.env.FIREBASE_PRIVATE_KEY &&
                       process.env.NEXT_PUBLIC_E2E_TESTING !== 'true';

if (!admin.apps.length && hasCredentials) {
  try {
    admin.initializeApp({
      credential: admin.credential.cert({
        projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
      }),
    });
  } catch (error: unknown) {
    console.error('Firebase admin initialization error', error);
  }
}

// Mock DB if credentials are missing
let db: any;
try {
  db = admin.firestore();
} catch (e) {
  console.warn("Firestore could not be initialized, using mock.");
  db = {
    collection: () => ({
      doc: () => ({
        get: async () => ({ exists: false, data: () => ({}) }),
        set: async () => {},
        update: async () => {},
        delete: async () => {},
      }),
      orderBy: () => ({
        limit: () => ({
          get: async () => ({ docs: [] })
        })
      })
    }),
    runTransaction: async (cb: any) => cb({
      get: async () => ({ exists: false, data: () => ({}) }),
      set: () => {},
      update: () => {},
      delete: () => {},
    })
  };
}

export { admin, db };
