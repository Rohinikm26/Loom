import { NextResponse } from 'next/server';
import { db } from '@/lib/firebaseAdmin';

export async function GET() {
  try {
    const snapshot = await db.collection('puzzleLeaderboard')
      .orderBy('xp', 'desc')
      .limit(10)
      .get();

    const leaderboard = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));

    return NextResponse.json({ leaderboard });
  } catch (error) {
    console.error('Error fetching leaderboard:', error);
    return NextResponse.json({ error: 'Failed to fetch leaderboard' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const { userId, xpToAdd, username = 'Anonymous' } = await request.json();

    if (!userId || typeof xpToAdd !== 'number') {
      return NextResponse.json({ error: 'Missing userId or xpToAdd' }, { status: 400 });
    }

    const userRef = db.collection('puzzleLeaderboard').doc(userId);
    
    await db.runTransaction(async (transaction) => {
      const doc = await transaction.get(userRef);
      if (!doc.exists) {
        transaction.set(userRef, { userId, username, xp: xpToAdd });
      } else {
        const newXp = (doc.data()?.xp || 0) + xpToAdd;
        transaction.update(userRef, { xp: newXp });
      }
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error updating leaderboard:', error);
    return NextResponse.json({ error: 'Failed to update leaderboard' }, { status: 500 });
  }
}
