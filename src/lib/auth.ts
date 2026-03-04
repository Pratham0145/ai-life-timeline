import { cookies } from 'next/headers';
import { db } from './db';

export interface SessionUser {
  id: string;
  email: string;
  name: string | null;
  avatar: string | null;
}

const SESSION_COOKIE_NAME = 'life_timeline_session';

export async function getSession(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const sessionId = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  
  if (!sessionId) {
    return null;
  }
  
  try {
    const user = await db.user.findUnique({
      where: { id: sessionId },
      select: {
        id: true,
        email: true,
        name: true,
        avatar: true,
      },
    });
    
    return user;
  } catch (error) {
    console.error('Error getting session:', error);
    return null;
  }
}

export async function createSession(userId: string): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, userId, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 30, // 30 days
    path: '/',
  });
}

export async function clearSession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}

export async function getOrCreateUser(email: string, name?: string): Promise<SessionUser> {
  let user = await db.user.findUnique({
    where: { email },
  });
  
  if (!user) {
    user = await db.user.create({
      data: {
        email,
        name: name || email.split('@')[0],
        avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${email}`,
      },
    });
    
    // Create some sample events and memories for new users
    await createSampleData(user.id);
  }
  
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    avatar: user.avatar,
  };
}

async function createSampleData(userId: string): Promise<void> {
  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();
  
  // Sample events
  const sampleEvents = [
    {
      title: 'Team Meeting',
      description: 'Weekly standup with the development team',
      date: new Date(currentYear, currentMonth, 5),
      source: 'calendar',
    },
    {
      title: 'Project Deadline',
      description: 'MVP submission for the new product',
      date: new Date(currentYear, currentMonth, 10),
      source: 'calendar',
    },
    {
      title: 'Birthday Party',
      description: "Friend's birthday celebration",
      date: new Date(currentYear, currentMonth, 15),
      source: 'manual',
    },
    {
      title: 'Doctor Appointment',
      description: 'Annual health checkup',
      date: new Date(currentYear, currentMonth, 20),
      source: 'calendar',
    },
    {
      title: 'Weekend Trip',
      description: 'Short getaway to the mountains',
      date: new Date(currentYear, currentMonth, 22),
      source: 'manual',
    },
  ];
  
  // Sample memories
  const sampleMemories = [
    {
      title: 'Beautiful Sunset',
      description: 'Watched an amazing sunset from the rooftop today',
      date: new Date(currentYear, currentMonth, 3),
      mood: 'happy',
    },
    {
      title: 'Code Review Success',
      description: 'Got positive feedback on my code review',
      date: new Date(currentYear, currentMonth, 7),
      mood: 'excited',
    },
    {
      title: 'Rainy Day',
      description: 'Stayed inside all day, feeling a bit down',
      date: new Date(currentYear, currentMonth, 12),
      mood: 'sad',
    },
    {
      title: 'Movie Night',
      description: 'Watched a great movie with friends',
      date: new Date(currentYear, currentMonth, 18),
      mood: 'happy',
    },
    {
      title: 'Late Night Coding',
      description: 'Working on the project until 2am',
      date: new Date(currentYear, currentMonth, 25),
      mood: 'tired',
    },
  ];
  
  // Create sample events
  for (const event of sampleEvents) {
    await db.event.create({
      data: {
        userId,
        ...event,
      },
    });
  }
  
  // Create sample memories
  for (const memory of sampleMemories) {
    await db.memory.create({
      data: {
        userId,
        ...memory,
      },
    });
  }
}
