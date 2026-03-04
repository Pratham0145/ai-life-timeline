import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { db } from '@/lib/db';
import { generateTimelineSummary } from '@/lib/ai';

// POST /api/summary - Generate AI summary
export async function POST(request: NextRequest) {
  try {
    const user = await getSession();
    
    if (!user) {
      return NextResponse.json(
        { error: 'Not authenticated' },
        { status: 401 }
      );
    }
    
    const body = await request.json();
    const { type, startDate, endDate } = body;
    
    if (!type || !startDate || !endDate) {
      return NextResponse.json(
        { error: 'Type, startDate, and endDate are required' },
        { status: 400 }
      );
    }
    
    if (type !== 'weekly' && type !== 'monthly') {
      return NextResponse.json(
        { error: 'Type must be "weekly" or "monthly"' },
        { status: 400 }
      );
    }
    
    const start = new Date(startDate);
    const end = new Date(endDate);
    
    // Get events in the date range
    const events = await db.event.findMany({
      where: {
        userId: user.id,
        date: {
          gte: start,
          lte: end,
        },
      },
      orderBy: { date: 'asc' },
    });
    
    // Get memories in the date range
    const memories = await db.memory.findMany({
      where: {
        userId: user.id,
        date: {
          gte: start,
          lte: end,
        },
      },
      orderBy: { date: 'asc' },
    });
    
    // Generate summary using AI
    const summary = await generateTimelineSummary({
      type,
      startDate: start,
      endDate: end,
      events: events.map((e) => ({
        title: e.title,
        date: e.date,
        description: e.description,
        source: e.source,
      })),
      memories: memories.map((m) => ({
        title: m.title,
        date: m.date,
        description: m.description,
        mood: m.mood,
      })),
    });
    
    return NextResponse.json({ summary });
  } catch (error) {
    console.error('Generate summary error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to generate summary' },
      { status: 500 }
    );
  }
}
