# Study Hub

A full-stack platform where students can share and download study notes, and discuss topics together.

## Tech Stack

- **Frontend:** React 19, React Router 7, Bootstrap 5, Vite
- **Backend:** Node.js, Express 5, REST API
- **Database:** MongoDB with Mongoose
- **File Uploads:** Multer

## Project Structure

```
Study-hub/
├── backend/          # Express REST API
│   ├── src/
│   │   ├── server.js
│   │   ├── app.js
│   │   ├── config/       # Database connection
│   │   ├── controllers/  # Route handlers
│   │   ├── middleware/    # Error handler, file upload
│   │   ├── models/       # Mongoose schemas
│   │   ├── routes/       # API routes
│   │   └── utils/
│   └── uploads/          # User uploaded files
├── frontend/         # React SPA (Vite)
│   ├── src/
│   │   ├── components/   # Navbar, Footer, Cards
│   │   ├── pages/        # Home, Notes, Chats, NewChat
│   │   └── services/     # API client
│   └── index.html
└── README.md
```

## Getting Started

### Prerequisites

- Node.js v18+
- MongoDB (local or Atlas)

### Backend Setup

```bash
cd backend
npm install
cp .env.example .env   # edit MONGODB_URI with your connection string
npm run dev             # starts API on http://localhost:3000
```

### Frontend Setup

```bash
cd frontend
npm install
npm run dev             # starts React on http://localhost:5173
```

The Vite dev server proxies `/api` requests to the backend automatically.

## API Endpoints

| Method | Endpoint                  | Description              |
|--------|---------------------------|--------------------------|
| GET    | /api/notes                | List all notes           |
| GET    | /api/notes?limit=6        | List notes (limited)     |
| POST   | /api/notes                | Upload a note (multipart)|
| GET    | /api/notes/:id/download   | Download note file       |
| GET    | /api/chats                | List all chats           |
| GET    | /api/chats?limit=6        | List chats (limited)     |
| POST   | /api/chats                | Create a chat            |

## Production Build

```bash
cd frontend
npm run build    # outputs to frontend/dist/
```

Serve the `dist/` folder with any static file server, or configure the backend to serve it.

## License

ISC
