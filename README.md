# EventRadar UI

A single-page application for discovering local events. Built as a portfolio / training project.

<p>
  <img src="docs/images/home-page.png" height="500" />
  <img src="docs/images/event-page.png" height="500" />
</p>

## Features

- Search events by keyword and location
- Filter by date with quick shortcuts (Today, Tomorrow, Upcoming)
- Infinite scroll pagination
- Event detail view with sessions, venue, and source links
- Active filter chips with individual or bulk clear
- URL-driven state — filters persist on refresh and are shareable

## Tech Stack

- **Vue 3** with Composition API and TypeScript
- **Quasar Framework** — UI component library and build tooling
- **Tailwind CSS v4** — utility styling alongside Quasar
- **TanStack Query** — server state management and caching
- **Pinia** — client-side state
- **Vue Router 4** — routing
- **vue-i18n** — internationalisation
- **Day.js** — date handling
- **Axios** — HTTP client

## Getting Started

### Prerequisites

- Node.js 20+
- pnpm 10+
- A running [EventRadar API](https://github.com/your-username/eventradar-api)

### 1. Clone & install

```bash
pnpm install
```

### 2. Configure environment

```bash
cp .env.example .env.local
```

Set the API base URL in `.env.local`:

```env
VITE_API_URL=http://localhost:8000
```

### 3. Start the dev server

```bash
pnpm dev
```

App will be available at `http://localhost:9000`.

### Build for production

```bash
pnpm build
```
