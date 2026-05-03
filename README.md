# Loom

Loom is an election education web platform designed to empower users with knowledge about democratic processes, voting mechanics, and electoral systems through interactive and visually engaging modules.

## Features

- **Contextual Learning**: In-depth articles and analyses of electoral systems.
- **Visual Learning**: Curated videos and infographics explaining complex topics.
- **Interactive Puzzles**: Test your knowledge with scenario-based challenges and quizzes.
- **Dynamic Mindmap**: Explore connections between different democratic concepts visually.
- **Progress Tracking**: Monitor your learning journey via a dedicated dashboard.

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Styling**: Tailwind CSS v3, shadcn/ui
- **Animations**: Framer Motion
- **Authentication & Database**: Firebase v10 (Google Sign-In, Firestore)

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Environment Setup

To use Firebase features, add your config to `.env.local` based on `.env.example`.

```env
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project_id.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project_id.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
```
