# Task Manager — Expo + NestJS (learning project)

A small full-stack task board based on [Assignment1.md](./Assignment1.md). Built to learn how a **mobile app** talks to a **backend API** with **file-based storage** (no database).

## Architecture

```mermaid
flowchart LR
  Mobile["Expo app (React Native)"]
  API["NestJS REST API"]
  WS["Socket.IO"]
  File["data/store.json"]

  Mobile -->|HTTP fetch| API
  Mobile -->|real-time events| WS
  API --> File
  WS --> API
```

| Layer | Tech | Role |
|-------|------|------|
| Mobile | Expo 56, Expo Router, TypeScript | UI: boards, kanban, deadline list, notifications |
| API | NestJS 11 | REST endpoints, validation, modules |
| Storage | `backend/data/store.json` | Single JSON file read/written on each change |
| Real-time | Socket.IO | Push board updates when cards move or change |

## Prerequisites

- Node.js 20+
- npm
- [Expo Go](https://expo.dev/go) on your phone (optional) or Android emulator

## 1. Start the backend

```bash
cd backend
npm install
npm run start:dev
```

API: `http://localhost:3000`

On first run, demo data is written to `backend/data/store.json`.

### Useful endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/health` | Health + counts |
| GET | `/api/boards` | List boards |
| GET | `/api/boards/:id` | Board with lists + cards |
| POST | `/api/lists/:listId/cards` | Create task |
| PATCH | `/api/cards/:id/move` | Drag-and-drop position |
| GET | `/api/cards?sort=deadline` | List view sorted by deadline |
| GET | `/api/reminders` | Tasks due in next 24h |
| WS | `board:event` | Real-time updates |

## 2. Start the mobile app

```bash
cd mobile
npm install
npx expo install socket.io-client react-native-gesture-handler react-native-draggable-flatlist expo-notifications
npm start
```

### API URL

| Where you run the app | Default API base |
|----------------------|------------------|
| iOS simulator | `http://localhost:3000` |
| Android emulator | `http://10.0.2.2:3000` |
| Physical device | Set `EXPO_PUBLIC_API_URL` in `mobile/.env` to your PC IP |

Example `.env`:

```
EXPO_PUBLIC_API_URL=http://192.168.1.10:3000
```

## Assignment features mapped

| Requirement | Implementation |
|-------------|----------------|
| Boards, lists, cards | Nest modules + kanban screen |
| Drag-and-drop | `react-native-draggable-flatlist` + `PATCH /cards/:id/move` |
| Assign users | `assignedUserId` on cards |
| Real-time updates | `EventsGateway` + `socket.io-client` |
| Comments / activity | Comments API + activity log in storage |
| Reminder alarm | `expo-notifications` + `/api/reminders` |
| Time, deadline, priority | Fields on card; shown on card UI |
| List view by deadline | **By deadline** tab |
| Card colors by deadline | `mobile/lib/cardColors.ts` (green when done) |

## Project layout

```
app-assignment/
├── backend/          # NestJS API
│   ├── src/
│   │   ├── storage/  # FileStorageService → store.json
│   │   ├── boards/
│   │   ├── cards/
│   │   └── events/   # WebSocket gateway
│   └── data/         # Created at runtime
├── mobile/           # Expo app
│   ├── app/          # Expo Router screens
│   └── lib/          # API client, colors, socket
└── Assignment1.md
```

## Learning path

1. Call `GET /api/health` in a browser — confirm the server runs.
2. Read `FileStorageService` — see load/update/persist to JSON.
3. Create a board from the app — trace `POST /api/boards` in `boards.controller.ts`.
4. Open a board — watch WebSocket events when you move a card.
5. Change `cardColors.ts` thresholds and reload the app.

## Notes

- File storage is fine for learning; for production you would use PostgreSQL, Redis, etc.
- `data/store.json` is gitignored; each machine gets fresh demo data on first run.
- WebSocket CORS is open (`*`) for development only.
