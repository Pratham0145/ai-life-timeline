'use client';

import { useState } from 'react';
import { format } from 'date-fns';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';
import { CalendarIcon, Loader2 } from 'lucide-react';

interface AddMemoryModalProps {
  open: boolean;
  onClose: () => void;
  onAdd: (memory: { title: string; date: Date; description?: string; mood?: string }) => Promise<void>;
}

const moods = [
  { value: 'happy', emoji: '😀', label: 'Happy' },
  { value: 'neutral', emoji: '😐', label: 'Neutral' },
  { value: 'sad', emoji: '😔', label: 'Sad' },
  { value: 'excited', emoji: '🤩', label: 'Excited' },
  { value: 'tired', emoji: '😴', label: 'Tired' },
];

export function AddMemoryModal({ open, onClose, onAdd }: AddMemoryModalProps) {
  const [title, setTitle] = useState('');
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [description, setDescription] = useState('');
  const [mood, setMood] = useState<string>('happy');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!title.trim() || !date) return;
    
    setIsLoading(true);
    try {
      await onAdd({
        title: title.trim(),
        date,
        description: description.trim() || undefined,
        mood,
      });
      
      // Reset form
      setTitle('');
      setDate(new Date());
      setDescription('');
      setMood('happy');
      onClose();
    } catch (error) {
      console.error('Failed to add memory:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    if (!isLoading) {
      setTitle('');
      setDate(new Date());
      setDescription('');
      setMood('happy');
      onClose();
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Add Memory</DialogTitle>
          <DialogDescription>
            Capture a special moment from your life with your mood.
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="memory-title">Title</Label>
            <Input
              id="memory-title"
              placeholder="What made this moment special?"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              disabled={isLoading}
              required
            />
          </div>
          
          <div className="space-y-2">
            <Label>Date</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    'w-full justify-start text-left font-normal',
                    !date && 'text-muted-foreground'
                  )}
                  disabled={isLoading}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {date ? format(date, 'PPP') : 'Pick a date'}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={date}
                  onSelect={setDate}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          </div>
          
          <div className="space-y-2">
            <Label>How did you feel?</Label>
            <div className="flex gap-2">
              {moods.map((m) => (
                <Button
                  key={m.value}
                  type="button"
                  variant={mood === m.value ? 'default' : 'outline'}
                  className={cn(
                    'flex-1 h-auto py-2 px-2',
                    mood === m.value && 'bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600'
                  )}
                  onClick={() => setMood(m.value)}
                  disabled={isLoading}
                >
                  <span className="text-xl">{m.emoji}</span>
                </Button>
              ))}
            </div>
            <p className="text-xs text-muted-foreground text-center">
              {moods.find((m) => m.value === mood)?.label}
            </p>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="memory-description">Notes (optional)</Label>
            <Textarea
              id="memory-description"
              placeholder="Add more details about this memory..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={isLoading}
              rows={3}
            />
          </div>
          
          <DialogFooter>
            <Button type="button" variant="outline" onClick={handleClose} disabled={isLoading}>
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={!title.trim() || !date || isLoading}
              className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                'Save Memory'
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
