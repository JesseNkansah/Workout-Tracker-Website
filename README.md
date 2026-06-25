# HabitFlow — Daily Habit Tracker

A responsive habit-tracking web application built with vanilla HTML, CSS, and JavaScript.

**Live Demo:** [your-username.github.io/habit-tracker](https://your-username.github.io/habit-tracker)

## Features

- **Create & manage habits** with category tagging (Health, Fitness, Mindfulness, Learning, Productivity, Social)
- **Streak tracking** — current and best streaks calculated from completion history
- **GitHub-style heatmap** — 12-week completion calendar per habit and a global 16-week overview
- **Weekly bar chart** — visualizes completion rate across the last 7 days
- **Category breakdown** — horizontal bar chart showing today's completion rate by category
- **Inline editing** — click Edit to rename a habit in place
- **Habit detail modal** — per-habit stats including 30-day rate, total completions, and mini heatmap
- **Filter tabs** — view All / Pending / Done habits
- **Persistent storage** — data saved to `localStorage`, survives page refresh
- **Fully responsive** — works on mobile and desktop

## Tech Stack

- HTML5, CSS3 (CSS custom properties, Grid, Flexbox)
- Vanilla JavaScript (ES6+, no frameworks or dependencies)
- `localStorage` for client-side persistence

## Getting Started

```bash
git clone https://github.com/your-username/habit-tracker.git
cd habit-tracker
open index.html   # or use Live Server in VS Code
```

No build step required — open `index.html` directly in any browser.

## Deployment (GitHub Pages)

1. Push this repo to GitHub
2. Go to **Settings → Pages**
3. Set source to `main` branch, `/ (root)`
4. Your site will be live at `https://your-username.github.io/habit-tracker`
