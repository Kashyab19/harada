# Harada Method - 64-Cell Roadmap App

A simple, friction-free web application for creating and tracking your Harada Method grids - a powerful goal-setting framework that breaks down your main goal into 8 pillars and 64 actionable daily tasks.

## Features

- 🎯 **8x8 Grid System**: Visual representation of your 64-cell roadmap
- 📝 **Goal Setting**: Define your main goal in the center
- 🏛️ **8 Pillars**: Identify critical supporting areas around your goal
- ✅ **Daily Check-ins**: Track completion of 56 actionable tasks
- 💾 **IndexedDB Storage**: All data saved automatically in your browser (persists across restarts)
- 🚀 **No Sign-in Required**: Start using immediately, zero friction

## Tech Stack

- **Next.js 16** (App Router)
- **TypeScript**
- **Tailwind CSS**
- **React 19**
- **IndexedDB** for persistent data storage (like Excalidraw)

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Run the development server:**
   ```bash
   npm run dev
   ```

3. **Open [http://localhost:3000](http://localhost:3000)** in your browser

That's it! No configuration needed. Your data is automatically saved to IndexedDB in your browser.

## How to Use

1. **Click "Get Started"** on the homepage
2. **Enter your main goal** in the center cell
3. **Edit pillars** (8 blue cells around center) - double-click to edit
4. **Edit actions** (56 gray cells) - double-click to edit
5. **Daily check-ins** - click action cells to mark as complete for today
6. **Track progress** - change the date picker to see different day's check-ins

## Data Storage

All your data is stored locally in your browser using IndexedDB (similar to how Excalidraw works):
- Your grid structure (main goal + all 64 cells)
- Daily check-in history (organized by date)

**Benefits of IndexedDB:**
- ✅ Persists across browser restarts (unlike sessionStorage)
- ✅ Can store larger amounts of data than localStorage
- ✅ Asynchronous (doesn't block the UI)
- ✅ More reliable for complex data structures

**Note**: Data is stored per browser/device. If you clear your browser data, your grid will be reset.

## Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Import project in Vercel
3. Deploy!

No environment variables needed - the app works out of the box.

## Project Structure

```
├── app/
│   ├── dashboard/     # Main dashboard with grid
│   ├── layout.tsx     # Root layout
│   └── page.tsx       # Landing page
├── components/
│   └── HaradaGrid.tsx # Main grid component
└── types/
    └── harada.ts      # TypeScript types
```

## License

MIT
