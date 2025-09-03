# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development Commands

### Running the Application
- **Start the server**: `npm start` - Runs the Express server on port 3000 (or PORT env variable)
- **Development setup**: Set `GEMINI_API_KEY` in `.env.local` file before running

### Environment Setup
- Prerequisites: Node.js
- Install dependencies: `npm install`
- Configure API key: Set `GEMINI_API_KEY` in `.env.local`

## Project Architecture

This is a full-stack React application for AI-powered image editing using Google's Gemini AI model.

### Frontend Architecture
- **Framework**: React with JSX/TSX components served as static files
- **Build System**: Vite for development and TypeScript compilation
- **Styling**: Tailwind CSS classes for UI components
- **State Management**: React hooks (useState, useCallback) in main App component

### Backend Architecture
- **Server**: Express.js server (`server.js`) handling both API and static file serving
- **AI Integration**: Google GenAI SDK (@google/genai) with Gemini 2.5 Flash Image Preview model
- **API Endpoint**: `/api/edit-image` - accepts image data and text prompts

### Key Components Structure
- **App.js**: Main application component managing state and orchestrating UI
- **services/geminiService.js**: Frontend service layer for API communication
- **components/**: UI components (ImageUpload, PromptInput, ResultDisplay, Loader, Header)
- **server.js**: Backend API server with Gemini AI integration

### Important Technical Details
- **File Handling**: Base64 image encoding with MIME type preservation
- **API Communication**: Frontend calls local Express API, which then calls Gemini API
- **Error Handling**: Comprehensive error states for API failures and safety blocks
- **Module System**: ES modules throughout (type: "module" in package.json)
- **Mixed File Extensions**: TypeScript components (.tsx) referenced in JS files but served as JavaScript

### Environment Variables
- `API_KEY` or `GEMINI_API_KEY`: Required for Gemini AI API authentication
- `PORT`: Optional server port (defaults to 3000)

### Development Notes
- Server serves TypeScript files as JavaScript with appropriate Content-Type headers
- Large payload support (10MB limit) for base64 image data
- Uses both safety checking and multimodal response handling for AI-generated content