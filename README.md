# 🚀 AI Life Timeline

An AI-powered life timeline application that helps you track, organize, and summarize your life events and memories.

![Next.js](https://img.shields.io/badge/Next.js-15-black?style=flat-square&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue?style=flat-square&logo=typescript)
![Prisma](https://img.shields.io/badge/Prisma-5.0-2D3748?style=flat-square&logo=prisma)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.0-38B2AC?style=flat-square&logo=tailwind-css)

## ✨ Features

- 🔐 **User Authentication** - Cookie-based session management with auto-generated avatars
- 📅 **Events Management** - Add, view, and delete calendar events
- 💭 **Memories with Mood Tracking** - Record memories with mood selection (Happy, Neutral, Sad, Excited, Tired)
- 🤖 **AI-Powered Summaries** - Generate personalized timeline summaries using AI
- 📱 **Beautiful Timeline UI** - Modern, responsive design with gradient headers and vertical timeline

## 🎯 MVP Features

| Feature | Status |
|---------|--------|
| Google Login (Mock) | ✅ |
| Calendar Events | ✅ |
| Manual Memories | ✅ |
| AI Summary | ✅ |
| Timeline UI | ✅ |

## 🛠️ Tech Stack

- **Frontend**: Next.js 15, React, TypeScript, Tailwind CSS, shadcn/ui
- **Backend**: Next.js API Routes
- **Database**: Prisma + SQLite
- **AI**: z-ai-web-dev-sdk

## 📦 Installation

```bash
# Clone the repository
git clone https://github.com/YOUR_USERNAME/ai-life-timeline.git

# Navigate to the project
cd ai-life-timeline

# Install dependencies
bun install

# Set up the database
bunx prisma db push

# Run the development server
bun run dev
```

## 🚀 Usage

1. Open `http://localhost:3000` in your browser
2. Login with any email address (mock authentication)
3. Start adding events and memories
4. Generate AI summaries for any month

## 📁 Project Structure

```
src/
├── app/
│   ├── page.tsx              # Main application
│   ├── layout.tsx            # Root layout
│   └── api/                  # API routes
│       ├── auth/             # Authentication endpoints
│       ├── events/           # Events CRUD
│       ├── memories/         # Memories CRUD
│       └── summary/          # AI summary generation
├── components/               # React components
│   ├── LoginScreen.tsx
│   ├── TimelineScreen.tsx
│   ├── AddEventModal.tsx
│   └── AddMemoryModal.tsx
└── lib/                      # Utilities
    ├── auth.ts               # Session management
    └── ai.ts                 # AI integration
```

## 🗄️ Database Schema

### Users
- `id` - Unique identifier
- `email` - User email
- `name` - Display name
- `avatar` - Avatar URL
- `created_at` - Account creation date

### Events
- `id` - Unique identifier
- `user_id` - Foreign key to users
- `title` - Event title
- `date` - Event date
- `description` - Event description
- `source` - "calendar" or "manual"

### Memories
- `id` - Unique identifier
- `user_id` - Foreign key to users
- `title` - Memory title
- `description` - Memory details
- `date` - Memory date
- `mood` - happy/neutral/sad/excited/tired

## 🔮 Future Enhancements (Version 2)

- [ ] Real Google OAuth integration
- [ ] Google Calendar API sync
- [ ] Photo timeline with image uploads
- [ ] Voice memo recordings
- [ ] Life analytics dashboard
- [ ] Mood charts and insights
- [ ] Life map visualization
- [ ] Auto travel detection

## 📄 License

MIT License - feel free to use this project for your own purposes!

## 🤝 Contributing

Contributions are welcome! Feel free to open issues or submit pull requests.

---

Built with ❤️ using Next.js and AI
