import ZAI from 'z-ai-web-dev-sdk';

export interface TimelineEvent {
  title: string;
  date: Date;
  description: string | null;
  source: string;
}

export interface TimelineMemory {
  title: string;
  date: Date;
  description: string | null;
  mood: string | null;
}

export interface SummaryInput {
  type: 'weekly' | 'monthly';
  startDate: Date;
  endDate: Date;
  events: TimelineEvent[];
  memories: TimelineMemory[];
}

function getMoodEmoji(mood: string | null): string {
  switch (mood) {
    case 'happy':
      return '😀';
    case 'neutral':
      return '😐';
    case 'sad':
      return '😔';
    case 'excited':
      return '🤩';
    case 'tired':
      return '😴';
    default:
      return '😐';
  }
}

function formatDate(date: Date): string {
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export async function generateTimelineSummary(input: SummaryInput): Promise<string> {
  try {
    const zai = await ZAI.create();
    
    // Format events
    const eventsText = input.events.length > 0
      ? input.events
          .map((e) => `- ${formatDate(e.date)}: ${e.title}${e.description ? ` - ${e.description}` : ''} [${e.source}]`)
          .join('\n')
      : 'No events recorded for this period.';
    
    // Format memories
    const memoriesText = input.memories.length > 0
      ? input.memories
          .map((m) => `- ${formatDate(m.date)}: ${m.title}${m.description ? ` - ${m.description}` : ''} ${getMoodEmoji(m.mood)}`)
          .join('\n')
      : 'No memories recorded for this period.';
    
    const periodLabel = input.type === 'weekly' ? 'week' : 'month';
    
    const prompt = `You are a personal life assistant. Based on the following events and memories, create a warm, engaging summary of the user's ${periodLabel}.

Events:
${eventsText}

Memories:
${memoriesText}

Create a concise but meaningful summary (2-3 paragraphs) that:
1. Highlights key activities and patterns
2. Acknowledges emotional moments based on mood
3. Creates a narrative of how they spent their time
4. Be encouraging and positive in tone

Write the summary in a friendly, personal style as if you were a close friend reflecting on their time.`;

    const completion = await zai.chat.completions.create({
      messages: [
        {
          role: 'system',
          content: 'You are a warm and empathetic personal life assistant who helps people reflect on their experiences and memories.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      temperature: 0.7,
      max_tokens: 500,
    });

    const summary = completion.choices[0]?.message?.content;
    
    if (!summary) {
      throw new Error('No summary generated');
    }
    
    return summary;
  } catch (error) {
    console.error('Error generating summary:', error);
    throw new Error('Failed to generate summary. Please try again.');
  }
}
