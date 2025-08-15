# AI Project Management System

## Overview

This is a full-stack web application that simulates an AI-powered project management system. Users can create projects by describing their requirements in natural language, and the system automatically generates AI agents, tasks, and project structures. The application features real-time updates, permission management, and detailed project tracking with a modern React frontend and Express.js backend.

## User Preferences

Preferred communication style: Simple, everyday language.
UI/UX Preference: Modern, visually appealing design with better user experience.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript and Vite for development
- **UI Components**: Radix UI primitives with shadcn/ui design system
- **Styling**: Tailwind CSS with CSS variables for theming
- **State Management**: TanStack Query for server state management
- **Routing**: Wouter for lightweight client-side routing
- **Real-time**: WebSocket integration for live updates
- **Build**: Vite with optimized production builds

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **API Design**: RESTful endpoints with WebSocket support
- **Real-time**: WebSocket server for live project updates
- **Middleware**: Custom logging and error handling
- **Development**: Hot reload with Vite integration

### Data Layer
- **ORM**: Drizzle ORM with PostgreSQL dialect
- **Database**: PostgreSQL (configured for Neon Database)
- **Schema**: Comprehensive relational schema with projects, agents, tasks, activities, permissions, and work logs
- **Migrations**: Drizzle Kit for schema management
- **Storage**: In-memory storage implementation with interface for database abstraction

### Key Features
- **AI Integration**: OpenAI API for natural language processing and project generation
- **Project Processing**: Automatic creation of agents and tasks from project descriptions
- **Permission System**: Agent permission requests with approval workflows
- **Activity Tracking**: Comprehensive logging of all system activities
- **Real-time Updates**: Live project status and agent progress updates
- **Task Management**: Categorized tasks with dependencies and progress tracking

### Authentication & Authorization
- **Session Management**: Express sessions with PostgreSQL store
- **Permission Controls**: Role-based access for agent actions
- **Request Approval**: Human oversight for sensitive operations

### Development Tools
- **TypeScript**: Strict type checking across frontend and backend
- **Path Aliases**: Organized imports with @ and @shared prefixes
- **Code Quality**: ESLint and Prettier configurations
- **Development**: Replit-optimized with runtime error handling

## External Dependencies

### Core Services
- **Neon Database**: PostgreSQL hosting with connection pooling
- **OpenAI API**: GPT models for natural language processing and agent simulation

### Frontend Libraries
- **React Ecosystem**: React DOM, React Hook Form with Zod validation
- **UI Components**: Complete Radix UI component suite for accessibility
- **Styling**: Tailwind CSS with class-variance-authority for component variants
- **Utilities**: clsx for conditional classes, date-fns for date handling

### Backend Libraries
- **Database**: Drizzle ORM with Neon serverless adapter
- **WebSocket**: ws library for real-time communication
- **Session**: connect-pg-simple for PostgreSQL session storage
- **Build**: ESBuild for production bundling

### Development Dependencies
- **Build Tools**: Vite with React plugin and TypeScript support
- **Replit Integration**: Custom plugins for development environment
- **Type Safety**: Zod for runtime validation and TypeScript definitions