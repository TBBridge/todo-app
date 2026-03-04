# Hierarchical Todo App

A modern hierarchical task management web application built with React, TypeScript, and TailwindCSS.

## Features

- Create and manage tasks with parent-child relationships
- Expand/collapse task hierarchies
- Mark tasks as complete
- Edit and delete tasks
- Persistent storage using browser LocalStorage
- Modern, responsive UI with smooth animations

## Tech Stack

- **Frontend**: React 19 with TypeScript
- **Build Tool**: Vite 8
- **Styling**: TailwindCSS v4
- **State Management**: React Context API + useReducer
- **Linting**: ESLint
- **Formatting**: Prettier

## Project Structure

```
src/
├── components/     # React components
├── context/        # Context providers for state management
├── hooks/          # Custom React hooks
├── types/          # TypeScript type definitions
├── utils/          # Utility functions
├── App.tsx         # Main application component
└── main.tsx        # Application entry point
```

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint
- `npm run lint:fix` - Fix ESLint errors
- `npm run format` - Format code with Prettier
- `npm run format:check` - Check code formatting

### Code Style

This project uses ESLint and Prettier for code quality and formatting. Run `npm run format` before committing changes.

## Deployment

This application is configured for deployment on Vercel. Simply connect your GitHub repository to Vercel for automatic deployments.

## License

MIT
