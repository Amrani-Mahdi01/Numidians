# Numidians Community Platform

A comprehensive community platform for gaming, technical workshops, and community events.

## Project Overview

Numidians is a full-stack web application that enables:
- **Gaming Rooms**: Create and manage gaming communities with real-time chat
- **Workshops**: Register and attend technical workshops on AI, Cybersecurity, and Career Advice
- **Events**: Discover and register for community events and competitions
- **User Profiles**: Build your gamer profile and track your activities

## Getting Started

The only requirement is having Node.js & npm installed - [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating)

Follow these steps:

```sh
# Step 1: Clone the repository using the project's Git URL.
git clone <YOUR_GIT_URL>

# Step 2: Navigate to the project directory.
cd numidians

# Step 3: Install the necessary dependencies.
npm install

# Step 4: Set up environment variables
# Create a .env.local file with your Supabase credentials:
# VITE_SUPABASE_URL=your_supabase_url
# VITE_SUPABASE_PUBLISHABLE_KEY=your_supabase_key

# Step 5: Start the development server.
npm run dev
```

## Technologies

This project is built with:

- Vite
- TypeScript
- React
- shadcn-ui
- Tailwind CSS
- Supabase (Backend & Authentication)
- Sonner (Toast notifications)
- Date-fns (Date utilities)

## Building for Production

```sh
# Build the project
npm run build

# Preview production build locally
npm run preview
```

## Deployment

The project is configured for deployment on Netlify. See `netlify.toml` for build and deployment configuration.

Key environment variables required for Netlify:
- `VITE_SUPABASE_URL`: Your Supabase project URL
- `VITE_SUPABASE_PUBLISHABLE_KEY`: Your Supabase publishable key
