# Member Growth Timeline Tracker

各メンバーの成長ストーリーをタイムラインで可視化し、「ビフォーアフター」を追えるグローストラッカー。

A fullstack TypeScript application for tracking and visualizing member growth journeys through milestones, events, and AI-powered summaries.

## Features

- **Growth Milestones**: Define community-wide growth milestones across categories (inner work, skills, service)
- **Event Tracking**: Record when members achieve milestones with notes and evidence
- **Timeline Visualization**: Beautiful UI showing chronological growth progression
- **AI Summarization**: Automatically generate summaries of member growth journeys
- **Stats & Analytics**: Track event counts, category distribution, and growth patterns

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Database**: PostgreSQL with Prisma ORM
- **Styling**: Tailwind CSS
- **Markdown**: React Markdown with GFM support
- **Testing**: Jest + React Testing Library

## Quick Start

### Prerequisites

- Node.js 18+
- Docker & Docker Compose
- npm or yarn

### Automated Setup

The easiest way to get started:

```bash
# Clone the repository
git clone <your-repo-url>
cd member-growth-timeline-tracker

# Run the setup script
./scripts/setup.sh

# Start the development server
npm run dev
```

Visit http://localhost:3000 to see the application!

### Manual Setup

If you prefer manual setup:

```bash
# 1. Install dependencies
npm install

# 2. Copy environment variables
cp .env.example .env

# 3. Start PostgreSQL
docker-compose up -d

# 4. Generate Prisma Client
npx prisma generate

# 5. Push database schema
npx prisma db push

# 6. Seed the database
npm run db:seed

# 7. Start development server
npm run dev
```

## Database Schema

### GrowthMilestone

Defines achievable milestones within a community.

```typescript
{
  id: string              // Unique identifier
  communityId: string     // Community this milestone belongs to
  key: string            // Unique key within community (e.g., "first_quest")
  name: string           // Display name
  descriptionMarkdown: string  // Rich description
  category: enum         // 'inner_work' | 'skill' | 'service' | 'other'
  createdAt: DateTime
}
```

### MemberGrowthEvent

Records when a member achieves a milestone.

```typescript
{
  id: string              // Unique identifier
  memberId: string        // Reference to member
  milestoneId: string     // Reference to milestone
  ts: DateTime           // When the event occurred
  notesMarkdown?: string // Optional notes
  evidenceRefJson?: string // JSON array of evidence references
  createdAt: DateTime
}
```

**Evidence Reference Structure:**
```json
[
  {
    "type": "quest" | "ritual" | "artifact" | "other",
    "id": "string",
    "title": "optional string",
    "url": "optional url"
  }
]
```

### MemberGrowthSummary

AI-generated or manual summary of member's growth.

```typescript
{
  id: string
  memberId: string        // One-to-one with member
  summaryMarkdown: string // Rich summary text
  tagsJson?: string      // JSON array of tags
  updatedAt: DateTime
}
```

## API Reference

### Milestones

**Create a Milestone**
```http
POST /api/milestones
Content-Type: application/json

{
  "communityId": "my-community",
  "key": "first_meditation",
  "name": "First Meditation",
  "descriptionMarkdown": "Completed first meditation session",
  "category": "inner_work"
}
```

**Get Milestones**
```http
GET /api/milestones?communityId=my-community&category=skill
```

### Growth Events

**Record a Growth Event**
```http
POST /api/growth-events
Content-Type: application/json

{
  "memberId": "user-123",
  "milestoneId": "milestone-abc",
  "ts": "2024-01-15T10:00:00Z",
  "notesMarkdown": "Great experience!",
  "evidenceRefJson": "[{\"type\":\"quest\",\"id\":\"q1\",\"title\":\"My Quest\"}]"
}
```

**Get Events**
```http
GET /api/growth-events?memberId=user-123&limit=50
```

### Member Timeline

**Get Member Timeline**
```http
GET /api/members/{memberId}/timeline
```

Returns:
```json
{
  "memberId": "user-123",
  "events": [...],
  "summary": {...},
  "stats": {
    "totalEvents": 10,
    "categoryCounts": [...],
    "firstEvent": "2024-01-01T...",
    "latestEvent": "2024-03-01T..."
  },
  "eventsByCategory": {...}
}
```

### Summaries

**Create/Update Summary**
```http
POST /api/members/{memberId}/summary
Content-Type: application/json

{
  "summaryMarkdown": "# My Growth\n\nI have grown significantly...",
  "tagsJson": "[\"active\",\"mentor\"]"
}
```

**Generate AI Summary**
```http
POST /api/members/{memberId}/summarize
```

Automatically analyzes all events and generates a summary.

## UI Routes

- `/` - Home page with links
- `/members/[id]/growth` - Member growth timeline view

Example: http://localhost:3000/members/demo/growth

## Integration with Legacy Systems

### Quest Engine Integration

When a quest is completed, trigger a growth event:

```typescript
// In your quest completion handler
await fetch('/api/growth-events', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    memberId: quest.userId,
    milestoneId: quest.milestoneId,
    ts: new Date(),
    notesMarkdown: `Completed quest: ${quest.title}`,
    evidenceRefJson: JSON.stringify([{
      type: 'quest',
      id: quest.id,
      title: quest.title,
      url: `/quests/${quest.id}`
    }])
  })
});
```

### Legacy Archive Vault Integration

When accessing archived member data:

```typescript
// Fetch growth timeline for archived members
const timeline = await fetch(`/api/members/${archiveMemberId}/timeline`);
const { events, summary, stats } = await timeline.json();

// Display growth data alongside archived profile
```

### Ritual Tracking Integration

Record ritual completions as growth events:

```typescript
// After ritual completion
await fetch('/api/growth-events', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    memberId: ritual.participantId,
    milestoneId: 'ritual_completion_10',
    ts: ritual.completedAt,
    evidenceRefJson: JSON.stringify([{
      type: 'ritual',
      id: ritual.id,
      title: ritual.name
    }])
  })
});
```

## Development

### Available Scripts

```bash
npm run dev          # Start development server (with Turbopack)
npm run build        # Build for production
npm start            # Start production server
npm run lint         # Run ESLint
npm test             # Run tests
npm run test:watch   # Run tests in watch mode

# Database
npm run db:push      # Push schema changes to database
npm run db:migrate   # Create and run migrations
npm run db:studio    # Open Prisma Studio (database GUI)
npm run db:seed      # Seed database with example data
```

### Database Management

**View/Edit Data:**
```bash
npm run db:studio
```

**Reset Database:**
```bash
docker-compose down -v  # Remove volumes
docker-compose up -d    # Restart
npx prisma db push      # Recreate schema
npm run db:seed         # Reseed
```

**Create Migration:**
```bash
npx prisma migrate dev --name your_migration_name
```

## Testing

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm test -- --coverage
```

## Project Structure

```
.
├── app/
│   ├── api/
│   │   ├── growth-events/      # Growth event endpoints
│   │   ├── milestones/         # Milestone endpoints
│   │   └── members/[id]/       # Member-specific endpoints
│   ├── members/[id]/growth/    # Timeline UI page
│   ├── layout.tsx
│   ├── page.tsx
│   └── globals.css
├── components/
│   └── TimelineEvent.tsx       # Timeline event component
├── lib/
│   ├── prisma.ts              # Prisma client singleton
│   └── types.ts               # Zod schemas & types
├── prisma/
│   ├── schema.prisma          # Database schema
│   └── seed.ts               # Seed script
├── __tests__/
│   └── lib/
│       └── types.test.ts      # Type validation tests
├── scripts/
│   └── setup.sh              # Automated setup script
├── docker-compose.yml
└── package.json
```

## Environment Variables

```env
# Database connection
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/growth_tracker?schema=public"

# Optional: AI Summarization
# OPENAI_API_KEY="your-api-key"

# Optional: For production deployment
# NEXT_PUBLIC_BASE_URL="https://your-domain.com"
```

## Deployment

### Docker Production

```bash
# Build production image
docker build -t growth-tracker .

# Run with docker-compose
docker-compose -f docker-compose.prod.yml up -d
```

### Vercel/Netlify

1. Connect your repository
2. Set environment variables (DATABASE_URL)
3. Deploy!

Database must be accessible from deployment platform (use hosted PostgreSQL like Supabase, Neon, or Railway).

## Contributing

1. Create a feature branch
2. Make your changes
3. Write/update tests
4. Submit a pull request

## License

See LICENSE file for details.

## Support

For issues and questions:
- Check existing issues
- Create a new issue with details
- Provide reproduction steps

---

Built with ❤️ for tracking meaningful growth journeys.
