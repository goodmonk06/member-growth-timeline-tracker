# Changelog

All notable changes to the Member Growth Timeline Tracker will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.3.0] - Phase 3: Deep Expansion - 2025-11-18

### Added

#### Domain Model Expansion
- **MemberProfile**: Dedicated member profiles with bio, avatar, points, and streaks
- **GrowthGoal**: Goal setting and tracking with progress and target dates
- **GrowthPathway**: Templated growth journeys with ordered milestone steps
- **PathwayMilestone**: Links milestones to pathways in specific order
- **MemberPathway**: Tracks member enrollment and progress in pathways
- **EventReaction**: Emoji reactions on growth events
- **EventComment**: Threaded comments on growth events
- **GrowthStreak**: Track consistency patterns (daily check-ins, meditation, etc.)

#### API Endpoints
- `POST/GET /api/goals` - Create and query growth goals
- `GET/PATCH/DELETE /api/goals/[id]` - Individual goal operations
- `POST/GET /api/pathways` - Create and query pathways
- `GET/PATCH/DELETE /api/pathways/[id]` - Individual pathway operations
- `POST /api/pathways/[id]/enroll` - Enroll in a pathway
- `POST/GET/DELETE /api/events/[id]/reactions` - Manage event reactions
- `POST/GET /api/events/[id]/comments` - Manage event comments
- `GET/PATCH /api/profiles/[id]` - Member profile operations

#### Extension Points & Adapters
- **INotificationAdapter**: Interface for notification providers (console, webhook)
- **IAnalyticsAdapter**: Interface for analytics providers (in-memory, external)
- **Domain Event System**: Typed events with pub/sub event bus
- **Event Handlers**: Connect domain events to adapters automatically

#### Infrastructure
- **Logging**: Centralized logger with contextual information
- **Metrics**: In-memory metrics collector for tracking performance
- **Error Handling**: Centralized error classes and formatting
- **API Handler Wrapper**: Automatic error handling, logging, and metrics for all endpoints

#### Developer Experience
- **CLI Tool**: Admin commands for stats, listing members, pathways, milestones
- **Comprehensive Seed**: Rich seed data with 5 member personas, goals, pathways, reactions
- **Scripts**: Added typecheck, format, db:seed:full, db:reset, test:coverage
- **Event System**: Register handlers to respond to domain events

#### Documentation
- Phase 3 Overview document (docs/PHASE3_OVERVIEW.md)
- Expanded README with all features
- This CHANGELOG

### Changed
- **GrowthMilestone**: Added pointValue, iconEmoji, updatedAt fields
- **MemberGrowthEvent**: Added pointsEarned, isPublic fields, relations to profile/reactions/comments
- **MemberGrowthSummary**: Added relation to MemberProfile

### Enhanced
- Type definitions with Zod schemas for all new entities
- Prisma schema with 11 total models (up from 3)
- Test coverage foundation (more tests needed)

## [0.2.0] - Phase 2: Foundation & Consistency - 2025-11-18

### Added
- Dockerfile for containerized deployment
- Full docker-compose.yml with app and PostgreSQL services
- Centralized error handling system (lib/errors.ts)
- Structured logging utility (lib/logger.ts)
- Metrics collection system (lib/metrics.ts)
- API handler wrapper for consistent error/logging/metrics

### Changed
- Updated docker-compose to include app service with health checks
- Improved error responses with consistent format

## [0.1.0] - Initial Implementation - 2025-11-18

### Added
- Next.js 15 with TypeScript and App Router
- Prisma ORM with PostgreSQL
- Core domain models: GrowthMilestone, MemberGrowthEvent, MemberGrowthSummary
- RESTful API endpoints for milestones, events, timeline, summaries
- Timeline visualization UI at /members/[id]/growth
- AI-powered summarization endpoint (template-based)
- Seed script with demo data
- Docker Compose for PostgreSQL
- Basic Jest test suite
- Comprehensive README

### Technical Stack
- Next.js 15
- TypeScript
- PostgreSQL + Prisma
- Tailwind CSS
- React Markdown
- Zod validation
- Jest testing

---

## Upgrade Guide

### From 0.2.0 to 0.3.0

**Database Migration Required:**

The schema has been significantly expanded. To upgrade:

1. Backup your existing data
2. Run `npm run db:push` to apply schema changes
3. Optionally run `npm run db:seed:full` for new demo data

**Breaking Changes:**
- GrowthMilestone now requires `pointValue` (defaults to 10)
- MemberGrowthEvent now requires a MemberProfile to exist for the memberId
- Events may need to be manually associated with profiles if upgrading with existing data

**New Features to Integrate:**
- Register event handlers in your app startup:
  ```typescript
  import { registerEventHandlers } from '@/lib/events/handlers';
  registerEventHandlers();
  ```

- Use adapters for notifications and analytics:
  ```typescript
  import { notificationAdapter } from '@/lib/adapters/notification';
  import { analyticsAdapter } from '@/lib/adapters/analytics';
  ```

### From 0.1.0 to 0.2.0

**Docker Compose Updated:**
- The docker-compose.yml now includes the app service
- Run `docker-compose up --build` to rebuild with new configuration

**Error Handling:**
- API responses now follow consistent error format
- Errors include timestamp, code, and optional details

---

## Future Roadmap

### Phase 4 Ideas
- Real AI integration (OpenAI, Anthropic) for summaries
- WebSocket support for real-time updates
- Advanced analytics dashboard
- Export functionality (PDF reports, CSV data)
- Email/SMS notification adapters
- Calendar integration for goals and pathways
- Gamification enhancements (badges, levels, leaderboards)
- Mobile-responsive UI improvements
- GraphQL API option
- Multi-tenancy support for multiple communities

### Performance & Scale
- Redis caching layer
- Background job queue (BullMQ)
- Database query optimization
- CDN integration for avatars/assets
- Horizontal scaling support

### Integrations
- Slack/Discord webhooks
- Notion sync
- Google Calendar
- Zapier integration
- OAuth authentication
- External CRM sync
