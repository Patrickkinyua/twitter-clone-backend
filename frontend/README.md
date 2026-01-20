# CampusConnect - Frontend

A modern React frontend for the Twitter-style university social networking platform with a vibrant, campus-focused design.

## 🚀 Features

- **Modern UI/UX**: Clean, responsive design with Tailwind CSS
- **Authentication**: Secure login and signup with JWT tokens
- **Social Feed**: Real-time post feed with like, comment functionality
- **User Profiles**: Beautiful profile pages with cover images and bio
- **Follow System**: Connect with other users on campus
- **University Theme**: Vibrant colors and campus-focused terminology

## 🛠️ Tech Stack

- **React 18** with TypeScript
- **Vite** for fast development and building
- **React Router** for navigation
- **Tailwind CSS** for styling
- **Axios** for API calls
- **Context API** for state management

## 📦 Installation

1. Install dependencies:
```bash
npm install
```

2. Create a `.env` file in the frontend directory (optional):
```env
VITE_API_URL=http://localhost:3000/api
```

3. Start the development server:
```bash
npm run dev
```

The app will be available at `http://localhost:3001`

## 📁 Project Structure

```
frontend/
├── src/
│   ├── components/       # Reusable UI components
│   │   ├── layout/      # Header, Sidebar, etc.
│   │   ├── posts/       # PostCard, CreatePost, CommentSection
│   │   └── users/       # User-related components
│   ├── contexts/        # React Context providers
│   ├── hooks/           # Custom React hooks
│   ├── pages/           # Page components
│   │   └── auth/        # Login, Signup pages
│   ├── services/        # API service layer
│   ├── types/           # TypeScript type definitions
│   ├── utils/           # Utility functions
│   └── App.tsx          # Main app component
├── public/              # Static assets
└── index.html           # HTML entry point
```

## 🎨 Design System

The app uses a custom color palette with university/campus theme:

- **Primary**: Indigo (`#4F46E5`) - Knowledge and growth
- **Secondary**: Pink (`#EC4899`) - Social connections
- **Accent**: Emerald (`#10B981`) - Fresh starts

## 🔧 Configuration

### Vite Configuration

The Vite config includes a proxy for API calls:
```typescript
server: {
  port: 3001,
  proxy: {
    '/api': {
      target: 'http://localhost:3000',
      changeOrigin: true,
    }
  }
}
```

### Tailwind Configuration

Custom theme colors and utilities are defined in `tailwind.config.js`.

## 🚀 Building for Production

```bash
npm run build
```

The build output will be in the `dist/` directory.

Preview the production build:
```bash
npm run preview
```

## 📝 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build

## 🔗 Backend Integration

Make sure the backend server is running on `http://localhost:3000`. The frontend is configured to proxy API requests to the backend.

## 🎓 CampusConnect Features

- University-themed UI with vibrant colors
- Campus-focused terminology and messaging
- Study groups and event discovery sections
- Student-friendly design patterns