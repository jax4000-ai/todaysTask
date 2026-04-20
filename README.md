# Today's Task Manager

A family daily task manager built with React, Firebase, and Tailwind CSS. Each family member gets their own task list that resets daily — completed tasks are cleared at the start of each new day, while incomplete tasks carry over.

## Features

- **Per-member task lists** — Separate task boards for Jackson and Flora
- **Daily reset logic** — Completed tasks are cleared at midnight; incomplete tasks carry over
- **Real-time sync** — Tasks are synced across devices via Firebase Firestore
- **Smooth animations** — UI transitions powered by Framer Motion
- **Responsive design** — Works on desktop and mobile

## Tech Stack

| Layer | Technology |
|-------|-----------|
| UI Framework | React 18 |
| Build Tool | Vite |
| Styling | Tailwind CSS |
| Database | Firebase Firestore |
| Animations | Framer Motion |
| Icons | Lucide React |

## Getting Started

### Prerequisites

- Node.js 18+
- A Firebase project with Firestore enabled

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/jax4000-ai/todaysTask.git
   cd todaysTask
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Configure Firebase:
   - Create a Firebase project at [console.firebase.google.com](https://console.firebase.google.com)
   - Enable Firestore Database
   - Copy your Firebase config into `src/firebase.js`

4. Start the development server:
   ```bash
   npm run dev
   ```

### Build for Production

```bash
npm run build
```

## Project Structure

```
src/
├── App.jsx                  # Root app component
├── firebase.js              # Firebase config & Firestore helpers
├── main.jsx                 # Entry point
├── index.css                # Global styles
└── components/
    ├── TaskManagerApp.jsx   # Main task manager logic & UI
    └── ui/                  # Reusable UI components (shadcn-style)
        ├── badge.jsx
        ├── button.jsx
        ├── card.jsx
        └── input.jsx
```

## License

MIT
