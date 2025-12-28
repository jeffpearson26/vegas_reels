# Neon Slots 777

## Overview

A neon-themed casino slot machine web application built with React and Express. Players can spin virtual slot reels with different bet levels and denominations, track their balance, and win prizes based on symbol combinations. The game features animated reels, confetti effects on wins, and a bonus spin system.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight alternative to React Router)
- **State Management**: TanStack React Query for server state, local React state for UI
- **Styling**: Tailwind CSS with custom neon theme, CSS variables for theming
- **UI Components**: shadcn/ui component library built on Radix UI primitives
- **Animations**: Framer Motion for reel spinning animations
- **Build Tool**: Vite with custom plugins for Replit integration

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **API Pattern**: REST endpoints under `/api/` prefix
- **Database ORM**: Drizzle ORM with PostgreSQL dialect
- **Database Connection**: Neon serverless PostgreSQL (`@neondatabase/serverless`)
- **Development**: Hot module replacement via Vite middleware

### Data Storage
- **Database**: PostgreSQL (Neon serverless)
- **Schema Location**: `shared/schema.ts` using Drizzle table definitions
- **Tables**:
  - `users`: Stores player accounts with username and balance
  - `spins`: Records each spin with bet amount, win amount, and result symbols
- **Migrations**: Drizzle Kit with `db:push` command

### Key Design Patterns
- **Shared Types**: Schema types exported from `shared/` directory, used by both client and server
- **Storage Interface**: `IStorage` interface in `server/storage.ts` abstracts database operations
- **Path Aliases**: `@/` for client source, `@shared/` for shared code, `@assets/` for generated images

### Game Logic
- Symbol types: cherry, bell, bar, seven, diamond, wild, bonus
- Win calculation based on 3-reel combinations with multipliers
- Wild symbols act as substitutes
- Bonus symbols trigger free spin features

## External Dependencies

### Database
- **Neon PostgreSQL**: Serverless PostgreSQL database accessed via `DATABASE_URL` environment variable
- **Connection**: WebSocket-based for serverless compatibility

### Frontend Libraries
- **Radix UI**: Accessible UI primitives for dialogs, tooltips, dropdowns, etc.
- **Framer Motion**: Animation library for reel spinning effects
- **canvas-confetti**: Win celebration effects
- **date-fns**: Date formatting utilities

### Development Tools
- **Vite Plugins**: Replit-specific plugins for cartographer, dev banner, and runtime error overlay
- **Custom Plugin**: `vite-plugin-meta-images` for OpenGraph image handling

### Asset Storage
- Generated neon symbol images stored in `attached_assets/generated_images/`
- Static assets served from `client/public/`