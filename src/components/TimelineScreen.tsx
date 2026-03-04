'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Calendar,
  Heart,
  Sparkles,
  LogOut,
  Plus,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Trash2,
  CalendarDays,
  Brain,
} from 'lucide-react';

interface User {
  id: string;
  email: string;
  name: string | null;
  avatar: string | null;
}

interface Event {
  id: string;
  title: string;
  date: string;
  description: string | null;
  source: string;
}

interface Memory {
  id: string;
  title: string;
  date: string;
  description: string | null;
  mood: string | null;
}

interface TimelineScreenProps {
  user: User;
  onLogout: () => void;
  onAddEvent: () => void;
  onAddMemory: () => void;
}

const moodEmojis: Record<string, string> = {
  happy: '😀',
  neutral: '😐',
  sad: '😔',
  excited: '🤩',
  tired: '😴',
};

const moodColors: Record<string, string> = {
  happy: 'bg-yellow-100 text-yellow-700 border-yellow-200',
  neutral: 'bg-gray-100 text-gray-700 border-gray-200',
  sad: 'bg-blue-100 text-blue-700 border-blue-200',
  excited: 'bg-purple-100 text-purple-700 border-purple-200',
  tired: 'bg-slate-100 text-slate-700 border-slate-200',
};

const months = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

export function TimelineScreen({ user, onLogout, onAddEvent, onAddMemory }: TimelineScreenProps) {
  const [events, setEvents] = useState<Event[]>([]);
  const [memories, setMemories] = useState<Memory[]>([]);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [isLoading, setIsLoading] = useState(true);
  const [summary, setSummary] = useState<string | null>(null);
  const [isGeneratingSummary, setIsGeneratingSummary] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const startDate = new Date(selectedYear, selectedMonth, 1);
      const endDate = new Date(selectedYear, selectedMonth + 1, 0);
      
      const [eventsRes, memoriesRes] = await Promise.all([
        fetch(`/api/events?startDate=${startDate.toISOString()}&endDate=${endDate.toISOString()}`),
        fetch(`/api/memories?startDate=${startDate.toISOString()}&endDate=${endDate.toISOString()}`),
      ]);
      
      if (eventsRes.ok) {
        const data = await eventsRes.json();
        setEvents(data.events);
      }
      
      if (memoriesRes.ok) {
        const data = await memoriesRes.json();
        setMemories(data.memories);
      }
      
      // Clear summary when date changes
      setSummary(null);
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [selectedYear, selectedMonth]);

  const handleDeleteEvent = async (id: string) => {
    setDeletingId(`event-${id}`);
    try {
      const res = await fetch(`/api/events/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setEvents(events.filter((e) => e.id !== id));
      }
    } catch (error) {
      console.error('Failed to delete event:', error);
    } finally {
      setDeletingId(null);
    }
  };

  const handleDeleteMemory = async (id: string) => {
    setDeletingId(`memory-${id}`);
    try {
      const res = await fetch(`/api/memories/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setMemories(memories.filter((m) => m.id !== id));
      }
    } catch (error) {
      console.error('Failed to delete memory:', error);
    } finally {
      setDeletingId(null);
    }
  };

  const generateSummary = async () => {
    setIsGeneratingSummary(true);
    try {
      const startDate = new Date(selectedYear, selectedMonth, 1);
      const endDate = new Date(selectedYear, selectedMonth + 1, 0);
      
      const res = await fetch('/api/summary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'monthly',
          startDate: startDate.toISOString(),
          endDate: endDate.toISOString(),
        }),
      });
      
      if (res.ok) {
        const data = await res.json();
        setSummary(data.summary);
      } else {
        const error = await res.json();
        console.error('Failed to generate summary:', error);
      }
    } catch (error) {
      console.error('Failed to generate summary:', error);
    } finally {
      setIsGeneratingSummary(false);
    }
  };

  const navigateMonth = (direction: 'prev' | 'next') => {
    if (direction === 'prev') {
      if (selectedMonth === 0) {
        setSelectedMonth(11);
        setSelectedYear(selectedYear - 1);
      } else {
        setSelectedMonth(selectedMonth - 1);
      }
    } else {
      if (selectedMonth === 11) {
        setSelectedMonth(0);
        setSelectedYear(selectedYear + 1);
      } else {
        setSelectedMonth(selectedMonth + 1);
      }
    }
  };

  // Group events and memories by date
  const groupedByDate: { [key: string]: { events: Event[]; memories: Memory[] } } = {};
  
  [...events, ...memories].forEach((item) => {
    const date = new Date('date' in item ? item.date : item.date).toDateString();
    if (!groupedByDate[date]) {
      groupedByDate[date] = { events: [], memories: [] };
    }
    if ('source' in item) {
      groupedByDate[date].events.push(item);
    } else {
      groupedByDate[date].memories.push(item);
    }
  });

  const sortedDates = Object.keys(groupedByDate).sort(
    (a, b) => new Date(a).getTime() - new Date(b).getTime()
  );

  const years = Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - 2 + i);

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-orange-50">
      {/* Header */}
      <header className="bg-gradient-to-r from-purple-500 via-pink-500 to-orange-400 text-white shadow-lg">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
                <Calendar className="w-5 h-5" />
              </div>
              <div>
                <h1 className="font-bold text-lg">Life Timeline</h1>
                <p className="text-sm text-white/80">Your personal journey</p>
              </div>
            </div>
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-10 w-10 rounded-full">
                  <Avatar>
                    <AvatarImage src={user.avatar || undefined} alt={user.name || ''} />
                    <AvatarFallback className="bg-white/20 text-white">
                      {user.name?.[0]?.toUpperCase() || user.email[0].toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56" align="end">
                <div className="flex items-center justify-start gap-2 p-2">
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium">{user.name}</p>
                    <p className="text-xs text-muted-foreground">{user.email}</p>
                  </div>
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={onLogout} className="text-red-500 focus:text-red-500">
                  <LogOut className="mr-2 h-4 w-4" />
                  Log out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 py-6">
        {/* Month Selector */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="icon"
              onClick={() => navigateMonth('prev')}
              className="h-9 w-9"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            
            <Select
              value={selectedMonth.toString()}
              onValueChange={(v) => setSelectedMonth(parseInt(v))}
            >
              <SelectTrigger className="w-[140px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {months.map((month, i) => (
                  <SelectItem key={month} value={i.toString()}>
                    {month}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            
            <Select
              value={selectedYear.toString()}
              onValueChange={(v) => setSelectedYear(parseInt(v))}
            >
              <SelectTrigger className="w-[100px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {years.map((year) => (
                  <SelectItem key={year} value={year.toString()}>
                    {year}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            
            <Button
              variant="outline"
              size="icon"
              onClick={() => navigateMonth('next')}
              className="h-9 w-9"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
          
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={onAddEvent}
              className="gap-1"
            >
              <CalendarDays className="h-4 w-4" />
              <span className="hidden sm:inline">Event</span>
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={onAddMemory}
              className="gap-1"
            >
              <Heart className="h-4 w-4" />
              <span className="hidden sm:inline">Memory</span>
            </Button>
          </div>
        </div>

        {/* AI Summary Section */}
        <Card className="mb-6 border-0 shadow-md bg-gradient-to-br from-purple-50 to-pink-50">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg flex items-center gap-2">
                <Brain className="h-5 w-5 text-purple-500" />
                AI Summary
              </CardTitle>
              <Button
                size="sm"
                onClick={generateSummary}
                disabled={isGeneratingSummary || (events.length === 0 && memories.length === 0)}
                className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
              >
                {isGeneratingSummary ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Sparkles className="mr-2 h-4 w-4" />
                    Generate Summary
                  </>
                )}
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {summary ? (
              <div className="prose prose-sm max-w-none">
                {summary.split('\n\n').map((paragraph, i) => (
                  <p key={i} className="text-gray-600 leading-relaxed">
                    {paragraph}
                  </p>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-sm">
                {events.length === 0 && memories.length === 0
                  ? 'Add some events and memories to generate a summary.'
                  : 'Click "Generate Summary" to get an AI-powered summary of your month.'}
              </p>
            )}
          </CardContent>
        </Card>

        {/* Timeline */}
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-purple-500" />
          </div>
        ) : sortedDates.length === 0 ? (
          <div className="text-center py-12">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 mb-4">
              <Calendar className="h-8 w-8 text-gray-400" />
            </div>
            <h3 className="font-medium text-gray-900 mb-1">No entries yet</h3>
            <p className="text-sm text-gray-500 mb-4">
              Start adding events and memories to your timeline
            </p>
            <div className="flex justify-center gap-2">
              <Button onClick={onAddEvent} variant="outline" size="sm">
                <Plus className="h-4 w-4 mr-1" />
                Add Event
              </Button>
              <Button onClick={onAddMemory} variant="outline" size="sm">
                <Plus className="h-4 w-4 mr-1" />
                Add Memory
              </Button>
            </div>
          </div>
        ) : (
          <div className="relative">
            {/* Vertical line */}
            <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gradient-to-b from-purple-200 via-pink-200 to-orange-200" />
            
            <ScrollArea className="h-[calc(100vh-400px)]">
              <div className="space-y-6 pl-10">
                {sortedDates.map((dateStr) => {
                  const date = new Date(dateStr);
                  const dayEvents = groupedByDate[dateStr].events;
                  const dayMemories = groupedByDate[dateStr].memories;
                  
                  return (
                    <div key={dateStr} className="relative">
                      {/* Date marker */}
                      <div className="absolute -left-10 w-8 h-8 rounded-full bg-white border-2 border-purple-300 flex items-center justify-center shadow-sm">
                        <span className="text-xs font-bold text-purple-500">
                          {date.getDate()}
                        </span>
                      </div>
                      
                      <div className="space-y-3">
                        <div className="text-sm font-medium text-gray-500">
                          {date.toLocaleDateString('en-US', {
                            weekday: 'long',
                            month: 'long',
                            day: 'numeric',
                          })}
                        </div>
                        
                        {/* Events */}
                        {dayEvents.map((event) => (
                          <Card
                            key={event.id}
                            className="border-0 shadow-sm bg-white/80 backdrop-blur-sm overflow-hidden"
                          >
                            <CardContent className="p-4">
                              <div className="flex items-start justify-between gap-2">
                                <div className="flex items-start gap-3">
                                  <div className="w-8 h-8 rounded-lg bg-purple-100 flex items-center justify-center shrink-0">
                                    <CalendarDays className="h-4 w-4 text-purple-600" />
                                  </div>
                                  <div>
                                    <h4 className="font-medium text-gray-900">{event.title}</h4>
                                    {event.description && (
                                      <p className="text-sm text-gray-500 mt-1">{event.description}</p>
                                    )}
                                    <Badge variant="secondary" className="mt-2 text-xs">
                                      {event.source === 'calendar' ? '📅 Calendar' : '✏️ Manual'}
                                    </Badge>
                                  </div>
                                </div>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-8 w-8 text-gray-400 hover:text-red-500 shrink-0"
                                  onClick={() => handleDeleteEvent(event.id)}
                                  disabled={deletingId === `event-${event.id}`}
                                >
                                  {deletingId === `event-${event.id}` ? (
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                  ) : (
                                    <Trash2 className="h-4 w-4" />
                                  )}
                                </Button>
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                        
                        {/* Memories */}
                        {dayMemories.map((memory) => (
                          <Card
                            key={memory.id}
                            className="border-0 shadow-sm bg-white/80 backdrop-blur-sm overflow-hidden"
                          >
                            <CardContent className="p-4">
                              <div className="flex items-start justify-between gap-2">
                                <div className="flex items-start gap-3">
                                  <div className="w-8 h-8 rounded-lg bg-pink-100 flex items-center justify-center shrink-0">
                                    <Heart className="h-4 w-4 text-pink-600" />
                                  </div>
                                  <div>
                                    <h4 className="font-medium text-gray-900">{memory.title}</h4>
                                    {memory.description && (
                                      <p className="text-sm text-gray-500 mt-1">{memory.description}</p>
                                    )}
                                    {memory.mood && (
                                      <Badge
                                        variant="outline"
                                        className={`mt-2 text-xs ${moodColors[memory.mood]}`}
                                      >
                                        {moodEmojis[memory.mood]} {memory.mood}
                                      </Badge>
                                    )}
                                  </div>
                                </div>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-8 w-8 text-gray-400 hover:text-red-500 shrink-0"
                                  onClick={() => handleDeleteMemory(memory.id)}
                                  disabled={deletingId === `memory-${memory.id}`}
                                >
                                  {deletingId === `memory-${memory.id}` ? (
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                  ) : (
                                    <Trash2 className="h-4 w-4" />
                                  )}
                                </Button>
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </ScrollArea>
          </div>
        )}
      </main>
    </div>
  );
}
