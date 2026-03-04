'use client';

import { useState, useEffect, useCallback } from 'react';
import { LoginScreen } from '@/components/LoginScreen';
import { TimelineScreen } from '@/components/TimelineScreen';
import { AddMemoryModal } from '@/components/AddMemoryModal';
import { AddEventModal } from '@/components/AddEventModal';
import { Toaster } from '@/components/ui/toaster';
import { useToast } from '@/hooks/use-toast';

interface User {
  id: string;
  email: string;
  name: string | null;
  avatar: string | null;
}

export default function Home() {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [showAddMemory, setShowAddMemory] = useState(false);
  const [showAddEvent, setShowAddEvent] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const { toast } = useToast();

  // Check if user is logged in
  const checkAuth = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/me');
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
      } else {
        setUser(null);
      }
    } catch (error) {
      console.error('Failed to check auth:', error);
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  const handleLogin = async (email: string, name?: string) => {
    setIsLoggingIn(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, name }),
      });

      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
        toast({
          title: 'Welcome!',
          description: `Logged in as ${data.user.name || data.user.email}`,
        });
      } else {
        const error = await res.json();
        toast({
          title: 'Login Failed',
          description: error.error || 'Something went wrong',
          variant: 'destructive',
        });
      }
    } catch (error) {
      console.error('Login error:', error);
      toast({
        title: 'Login Failed',
        description: 'Something went wrong. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      setUser(null);
      toast({
        title: 'Logged out',
        description: 'See you next time!',
      });
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const handleAddEvent = async (event: { title: string; date: Date; description?: string }) => {
    try {
      const res = await fetch('/api/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(event),
      });

      if (res.ok) {
        setRefreshKey((k) => k + 1);
        toast({
          title: 'Event Added',
          description: `"${event.title}" has been added to your timeline.`,
        });
      } else {
        throw new Error('Failed to add event');
      }
    } catch (error) {
      console.error('Add event error:', error);
      toast({
        title: 'Failed to Add Event',
        description: 'Please try again.',
        variant: 'destructive',
      });
      throw error;
    }
  };

  const handleAddMemory = async (memory: { title: string; date: Date; description?: string; mood?: string }) => {
    try {
      const res = await fetch('/api/memories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(memory),
      });

      if (res.ok) {
        setRefreshKey((k) => k + 1);
        toast({
          title: 'Memory Saved',
          description: `"${memory.title}" has been added to your timeline.`,
        });
      } else {
        throw new Error('Failed to add memory');
      }
    } catch (error) {
      console.error('Add memory error:', error);
      toast({
        title: 'Failed to Save Memory',
        description: 'Please try again.',
        variant: 'destructive',
      });
      throw error;
    }
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-orange-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-purple-200 border-t-purple-500" />
      </div>
    );
  }

  // Not logged in - show login screen
  if (!user) {
    return (
      <>
        <LoginScreen onLogin={handleLogin} isLoading={isLoggingIn} />
        <Toaster />
      </>
    );
  }

  // Logged in - show timeline
  return (
    <>
      <TimelineScreen
        key={refreshKey}
        user={user}
        onLogout={handleLogout}
        onAddEvent={() => setShowAddEvent(true)}
        onAddMemory={() => setShowAddMemory(true)}
      />
      
      <AddEventModal
        open={showAddEvent}
        onClose={() => setShowAddEvent(false)}
        onAdd={handleAddEvent}
      />
      
      <AddMemoryModal
        open={showAddMemory}
        onClose={() => setShowAddMemory(false)}
        onAdd={handleAddMemory}
      />
      
      <Toaster />
    </>
  );
}
