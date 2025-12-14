# Zonne-energie Zuid-Holland

A React-based web application for visualizing solar energy production data in Zuid-Holland, Netherlands. The app displays near-realtime solar energy utilization data with 10-minute granularity using interactive charts.

## Features

- **Interactive Charts**: Visualize solar energy production data using Recharts
- **Date Selection**: Navigate through historical and current solar energy data
- **Real-time Data**: Fetches near-realtime solar production data from the NED API
- **Responsive Design**: Built with Tailwind CSS for a modern, responsive interface

## Tech Stack

- **React 19** with TypeScript
- **Vite** for fast development and building
- **TanStack Query** for efficient data fetching and caching
- **Recharts** for data visualization
- **Tailwind CSS** for styling
- **Orval** for automatic API client generation

## Getting Started

### Prerequisites

- Node.js (latest LTS version recommended)
- npm or yarn

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

### Build

```bash
npm run build
```

### Preview Production Build

```bash
npm run preview
```

## Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run lint` - Run ESLint
- `npm run format` - Format code with Prettier
- `npm run generate:api` - Generate API client from OpenAPI specification

## Data Source

The application uses the NED (Nederlandse Energie Data) API to fetch solar energy production data for Zuid-Holland region.
