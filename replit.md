# VoiceSathi - Indian Government Voice Assistant

## Overview

VoiceSathi is a multilingual voice-enabled web application that helps Indian citizens discover and access government schemes and services. The application provides an intuitive interface where users can interact via voice commands in multiple Indian languages to find relevant government schemes based on their profile and needs.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter for client-side routing
- **UI Components**: shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with custom design tokens for government branding
- **State Management**: TanStack Query for server state management
- **Voice Interface**: Web Speech API integration for voice recognition and synthesis

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **API Design**: RESTful API architecture
- **Data Storage**: In-memory storage with interface for future database integration
- **Development Server**: Vite integration for hot module replacement

### Build System
- **Bundler**: Vite for frontend development and building
- **Backend Build**: ESBuild for server-side bundling
- **TypeScript**: Strict type checking across the entire codebase
- **Module System**: ES modules throughout

## Key Components

### Voice Interface
- **Speech Recognition**: Multi-language support (Hindi, English, Tamil, Telugu)
- **Speech Synthesis**: Text-to-speech in user's preferred language
- **Voice Command Processing**: Natural language understanding for scheme discovery
- **Real-time Feedback**: Visual indicators for listening and processing states

### Multilingual Support
- **Language Selection**: Support for 4 Indian languages with native script display
- **Translation System**: Comprehensive translation coverage for UI and content
- **Localized Content**: Government scheme information in multiple languages

### Scheme Management
- **Scheme Database**: Comprehensive government scheme information
- **Category-based Organization**: Schemes organized by target demographics (farmer, general, BPL)
- **Search and Filter**: Multiple filtering options by category, eligibility, and benefits
- **Detailed Information**: Complete scheme details including eligibility, benefits, and application process

### User Profile System
- **Profile Creation**: User occupation and category tracking
- **Personalized Recommendations**: Scheme suggestions based on user profile
- **Preference Storage**: Language and profile preferences

## Data Flow

1. **User Interaction**: Voice input captured through Web Speech API
2. **Language Processing**: Voice commands processed in user's selected language
3. **Scheme Matching**: Natural language processing to identify relevant schemes
4. **Data Retrieval**: API calls to backend for scheme information
5. **Response Generation**: Personalized responses with highlighted relevant schemes
6. **Voice Output**: Text-to-speech synthesis in user's language

## External Dependencies

### Core Framework Dependencies
- **React Ecosystem**: React 18, React DOM, React Router (Wouter)
- **UI Libraries**: Radix UI primitives, Lucide React icons
- **Utility Libraries**: Class Variance Authority, clsx, date-fns
- **Development Tools**: Vite, TypeScript, Tailwind CSS

### Database and Validation
- **Drizzle ORM**: Type-safe database operations with PostgreSQL support
- **Zod**: Runtime type validation and schema validation
- **Drizzle-Zod**: Integration between Drizzle schemas and Zod validation

### Backend Dependencies
- **Express.js**: Web application framework
- **Session Management**: Connect-pg-simple for PostgreSQL session storage
- **Development**: tsx for TypeScript execution, ESBuild for production builds

## Deployment Strategy

### Development Environment
- **Hot Reload**: Vite development server with HMR
- **Type Checking**: Real-time TypeScript compilation
- **Database**: Local PostgreSQL with Drizzle migrations
- **Environment Variables**: DATABASE_URL for database connection

### Production Build
- **Frontend**: Static assets built with Vite to `dist/public`
- **Backend**: Server bundle created with ESBuild to `dist/index.js`
- **Database**: PostgreSQL with connection pooling via Neon serverless
- **Process Management**: Node.js process with environment-based configuration

### Database Strategy
- **Current**: In-memory storage with typed interfaces for development
- **Future**: PostgreSQL integration ready via Drizzle ORM configuration
- **Migration**: Drizzle migrations configured for schema changes
- **Connection**: Environment-based database URL configuration

The application is designed to be easily deployable to platforms like Replit, with built-in support for development banners and runtime error overlays in development mode.