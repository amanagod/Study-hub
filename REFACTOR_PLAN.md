# Study Hub - Refactoring & Restructuring Plan

## 1. Current State Analysis

### What Exists Today

```
Study-hub/
├── app.js              # All routes + config + multer setup (123 lines)
├── models/
│   ├── chat.js         # Chat schema + separate DB connection
│   └── data.js         # Data/Notes schema + separate DB connection
├── views/
│   ├── index.ejs       # Home page (full HTML doc, 233 lines)
│   ├── notes.ejs       # All notes page (full HTML doc)
│   ├── chats.ejs       # All chats page (full HTML doc)
│   └── newchat.ejs     # New chat form (full HTML doc)
├── public/
│   ├── style.css       # Minimal custom CSS (15 lines)
│   └── images/home.jpg
├── package.json
├── README.md           # Describes a much larger app than what exists
└── .gitignore
```

**Tech Stack:** Node.js, Express 5, EJS, Mongoose, Multer, Bootstrap 5, MongoDB

### Core Features (Currently Working)

| Feature         | Status              |
|-----------------|---------------------|
| Upload notes    | Partially (uploads/ dir missing) |
| Download notes  | Works (if uploads exist) |
| List notes      | Works               |
| Create chats    | Works               |
| List chats      | Works               |
| Clear database  | Works (no auth!)     |

---

## 2. Bugs & Critical Issues

These must be fixed regardless of refactoring approach:

### Bug 1: Missing `public/uploads/` Directory
Multer writes to `./public/uploads/` but the directory doesn't exist. File uploads will crash.
```js
// app.js line 14
cb(null, "./public/uploads/");
```
**Fix:** Create the directory, or auto-create it on server start with `fs.mkdirSync`.

### Bug 2: Stale In-Memory Data
`docs` and `chats` are stored as module-level arrays (line 29-30). They only update when `/home` is visited. Routes like `/home/notes` and `/home/chats` serve whatever was last loaded, which can be stale or empty if `/home` was never hit.
```js
let docs = [];   // stale after first load
let chats = [];  // stale after first load
```
**Fix:** Query the database in every route handler, or use proper caching.

### Bug 3: `post.date` Doesn't Exist
Templates reference `post.date` but the Chat schema uses `created_at`. Dates never display.
```ejs
<!-- chats.ejs line 46 -->
<%= post.date %>       <!-- undefined, always blank -->
```
**Fix:** Change to `post.created_at` in all templates.

### Bug 4: Typo - "discription"
The field name `discription` is misspelled everywhere (models, routes, templates). Should be `description`.

### Bug 5: `/clear-database` Has Zero Authentication
Anyone can hit `GET /clear-database` and wipe everything.

### Bug 6: No Error Handling for Missing Files
The upload POST route (`app.post("/home")`) doesn't check if `req.file` exists before accessing `req.file.path`.

### Bug 7: Unused Dependencies
- `uuid` - imported but never used
- `bootstrap-icons` - installed but CDN is used instead
- `path` - built-in Node module, shouldn't be in `dependencies`

---

## 3. Architectural Problems

### Problem 1: Everything in `app.js`
All routes, middleware config, multer setup, and server startup live in one file. This doesn't scale.

### Problem 2: No EJS Partials
Every view is a full HTML document. The navbar, footer, head tags, and CDN links are duplicated 4 times. Changing Bootstrap version means editing 4 files.

### Problem 3: Two Separate Database Connections
`models/data.js` and `models/chat.js` each create their own `mongoose.createConnection()` to different databases (`process.env.url` and `process.env.urlcha`). Unless there's a specific reason for this, one connection to one database is simpler and more maintainable.

### Problem 4: No Validation or Sanitization
User input goes directly into the database. No server-side validation, no XSS protection, no file type validation for uploads.

### Problem 5: No Middleware Architecture
No error-handling middleware, no logging, no request validation, no rate limiting.

### Problem 6: README vs Reality
The README describes auth, courses, sessions, progress tracking, flashcards, quizzes, AI features, Docker, Socket.io, etc. None of this exists. The README is aspirational fiction.

---

## 4. Proposed New Structure

```
study-hub/
├── src/
│   ├── app.js                    # Express app setup (no listen)
│   ├── server.js                 # Entry point: imports app, calls listen
│   ├── config/
│   │   ├── db.js                 # Single MongoDB connection
│   │   ├── multer.js             # Multer storage config
│   │   └── env.js                # Environment variable validation
│   ├── models/
│   │   ├── Note.js               # Note schema (renamed from Data)
│   │   └── Chat.js               # Chat schema
│   ├── routes/
│   │   ├── index.js              # Route aggregator
│   │   ├── home.routes.js        # Home page routes
│   │   ├── notes.routes.js       # Notes CRUD routes
│   │   └── chats.routes.js       # Chats CRUD routes
│   ├── controllers/
│   │   ├── home.controller.js    # Home page logic
│   │   ├── notes.controller.js   # Notes business logic
│   │   └── chats.controller.js   # Chats business logic
│   ├── middleware/
│   │   ├── errorHandler.js       # Global error handling
│   │   ├── validate.js           # Input validation
│   │   └── upload.js             # File upload middleware
│   └── utils/
│       └── ensureDir.js          # Utility to ensure directories exist
├── views/
│   ├── layouts/
│   │   └── main.ejs              # Base layout (head, scripts, etc.)
│   ├── partials/
│   │   ├── navbar.ejs            # Shared navigation
│   │   ├── footer.ejs            # Shared footer
│   │   └── noteCard.ejs          # Reusable note card component
│   ├── home.ejs                  # Home page content
│   ├── notes/
│   │   ├── index.ejs             # All notes listing
│   │   └── upload.ejs            # Upload form (if separated)
│   └── chats/
│       ├── index.ejs             # All chats listing
│       └── new.ejs               # New chat form
├── public/
│   ├── css/
│   │   └── style.css
│   ├── js/                       # Client-side scripts (if needed)
│   ├── images/
│   └── uploads/                  # User uploaded files (gitignored)
├── tests/
│   ├── notes.test.js
│   └── chats.test.js
├── .env.example                  # Template for environment variables
├── .gitignore
├── package.json
└── README.md                     # Accurate documentation
```

---

## 5. Step-by-Step Refactoring Roadmap

### Phase 1: Fix Critical Bugs (Do First)

| # | Task | Priority |
|---|------|----------|
| 1 | Create `public/uploads/` directory and add to `.gitignore` | Critical |
| 2 | Fix stale data: query DB in every route handler | Critical |
| 3 | Fix `post.date` -> `post.created_at` in templates | Critical |
| 4 | Fix typo `discription` -> `description` everywhere | High |
| 5 | Add `req.file` existence check in upload route | High |
| 6 | Remove or protect `/clear-database` route | High |
| 7 | Remove unused dependencies (`uuid`, `bootstrap-icons`, `path`) | Medium |

### Phase 2: Extract & Organize (Structure)

| # | Task | Details |
|---|------|---------|
| 1 | Create `src/config/db.js` | Single mongoose connection, export the connection |
| 2 | Create `src/config/multer.js` | Move multer config out of app.js |
| 3 | Create `src/routes/` | Split routes into `notes.routes.js`, `chats.routes.js`, `home.routes.js` |
| 4 | Create `src/controllers/` | Move route handler logic into controller functions |
| 5 | Create `src/middleware/errorHandler.js` | Centralized error handling middleware |
| 6 | Create `src/app.js` | Clean app setup: middleware, routes, error handler |
| 7 | Create `src/server.js` | Just imports app and calls `app.listen()` |

### Phase 3: Views & Templates (DRY)

| # | Task | Details |
|---|------|---------|
| 1 | Install `ejs-mate` or `express-ejs-layouts` | Layout engine for EJS |
| 2 | Create `views/layouts/main.ejs` | Shared HTML shell: doctype, head, CDN links, scripts |
| 3 | Create `views/partials/navbar.ejs` | Extract navbar (currently duplicated) |
| 4 | Create `views/partials/footer.ejs` | Extract footer (currently duplicated) |
| 5 | Create `views/partials/noteCard.ejs` | Reusable card component for notes |
| 6 | Refactor all views | Use layout + partials, remove duplication |

### Phase 4: Data & Validation

| # | Task | Details |
|---|------|---------|
| 1 | Merge into single DB connection | Use one `mongoose.connect()` in `config/db.js` |
| 2 | Rename model `Data` -> `Note` | More descriptive model name |
| 3 | Add schema validation | Required fields, string lengths, enum values |
| 4 | Add `express-validator` | Server-side input validation on routes |
| 5 | Add file type validation | Only allow PDF, DOC, TXT, images for uploads |
| 6 | Add XSS protection | Sanitize user inputs before DB storage |

### Phase 5: Developer Experience

| # | Task | Details |
|---|------|---------|
| 1 | Create `.env.example` | Document all required env vars |
| 2 | Add `npm start` script | `"start": "node src/server.js"` |
| 3 | Update `npm run dev` | `"dev": "nodemon src/server.js"` |
| 4 | Add ESLint | Consistent code style |
| 5 | Add `.prettierrc` | Auto-formatting |
| 6 | Rewrite `README.md` | Match actual features, not aspirational ones |
| 7 | Add basic tests with Jest | At least test route responses |

### Phase 6: Feature Improvements (Optional / Future)

| # | Feature | Details |
|---|---------|---------|
| 1 | User authentication | Passport.js local strategy, login/register |
| 2 | Note categories/tags | Filter notes by subject |
| 3 | Search functionality | Wire up the search bar (currently non-functional) |
| 4 | Pagination | Replace the `count > 6` hack with proper pagination |
| 5 | Delete/Edit notes | Currently only create and read |
| 6 | File preview | Show PDF/image preview before download |
| 7 | Real timestamps | Display formatted dates on notes and chats |
| 8 | Flash messages | Success/error notifications after actions |
| 9 | Rate limiting | Prevent spam uploads and chat creation |
| 10 | Docker setup | `Dockerfile` + `docker-compose.yml` for easy deployment |

---

## 6. Code Samples for Key Refactors

### 6.1 Single Database Connection (`src/config/db.js`)

```js
const mongoose = require('mongoose');
require('dotenv').config();

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB connected');
  } catch (err) {
    console.error('MongoDB connection error:', err.message);
    process.exit(1);
  }
};

module.exports = connectDB;
```

### 6.2 Clean Model (`src/models/Note.js`)

```js
const mongoose = require('mongoose');

const noteSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Note name is required'],
    maxLength: [100, 'Name cannot exceed 100 characters'],
    trim: true,
  },
  description: {
    type: String,
    trim: true,
  },
  url: {
    type: String,
    required: true,
  },
}, { timestamps: true });  // auto-manages createdAt and updatedAt

module.exports = mongoose.model('Note', noteSchema);
```

### 6.3 Route File (`src/routes/notes.routes.js`)

```js
const express = require('express');
const router = express.Router();
const notesController = require('../controllers/notes.controller');
const upload = require('../middleware/upload');

router.get('/', notesController.getAllNotes);
router.get('/:id', notesController.downloadNote);
router.post('/', upload.single('file'), notesController.createNote);

module.exports = router;
```

### 6.4 Controller (`src/controllers/notes.controller.js`)

```js
const Note = require('../models/Note');

exports.getAllNotes = async (req, res, next) => {
  try {
    const notes = await Note.find().sort({ createdAt: -1 });
    res.render('notes/index', { notes });
  } catch (err) {
    next(err);
  }
};

exports.downloadNote = async (req, res, next) => {
  try {
    const note = await Note.findById(req.params.id);
    if (!note) return res.status(404).render('error', { message: 'Note not found' });
    res.download(note.url);
  } catch (err) {
    next(err);
  }
};

exports.createNote = async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).render('error', { message: 'File is required' });

    await Note.create({
      name: req.body.name,
      description: req.body.description,
      url: req.file.path,
    });

    res.redirect('/notes');
  } catch (err) {
    next(err);
  }
};
```

### 6.5 Error Handler Middleware (`src/middleware/errorHandler.js`)

```js
const errorHandler = (err, req, res, next) => {
  console.error(err.stack);

  const statusCode = err.statusCode || 500;
  const message = err.message || 'Something went wrong';

  res.status(statusCode).render('error', { message, statusCode });
};

module.exports = errorHandler;
```

### 6.6 EJS Layout (`views/layouts/main.ejs`)

Using `ejs-mate`:

```ejs
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title><%= typeof title !== 'undefined' ? title : 'Study Hub' %></title>
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.5/dist/css/bootstrap.min.css" rel="stylesheet">
  <link rel="stylesheet" href="/css/style.css">
</head>
<body>
  <%- include('../partials/navbar') %>

  <main class="container py-4">
    <%- body %>
  </main>

  <%- include('../partials/footer') %>

  <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.5/dist/js/bootstrap.bundle.min.js"></script>
</body>
</html>
```

### 6.7 Clean App Entry (`src/app.js`)

```js
const express = require('express');
const path = require('path');
const ejsMate = require('ejs-mate');
const connectDB = require('./config/db');
const errorHandler = require('./middleware/errorHandler');

const homeRoutes = require('./routes/home.routes');
const notesRoutes = require('./routes/notes.routes');
const chatsRoutes = require('./routes/chats.routes');

const app = express();

connectDB();

app.engine('ejs', ejsMate);
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, '../views'));

app.use(express.static(path.join(__dirname, '../public')));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.use('/', homeRoutes);
app.use('/notes', notesRoutes);
app.use('/chats', chatsRoutes);

app.use(errorHandler);

module.exports = app;
```

---

## 7. Environment Variables (`.env.example`)

```env
# MongoDB
MONGODB_URI=mongodb://localhost:27017/studyhub

# Server
PORT=3000

# File Uploads
MAX_FILE_SIZE=10485760  # 10MB in bytes
```

---

## 8. Updated `package.json` (Target)

```json
{
  "name": "study-hub",
  "version": "2.0.0",
  "description": "Platform where students can share notes and discuss",
  "main": "src/server.js",
  "scripts": {
    "start": "node src/server.js",
    "dev": "nodemon src/server.js",
    "test": "jest",
    "lint": "eslint src/"
  },
  "dependencies": {
    "dotenv": "^16.5.0",
    "ejs": "^3.1.10",
    "ejs-mate": "^4.0.0",
    "express": "^5.1.0",
    "express-validator": "^7.0.0",
    "mongoose": "^8.15.0",
    "multer": "^1.4.5-lts.2"
  },
  "devDependencies": {
    "eslint": "^9.0.0",
    "jest": "^29.0.0",
    "nodemon": "^3.0.0",
    "supertest": "^6.0.0"
  }
}
```

---

## 9. Priority Summary

| Priority | What | Why |
|----------|------|-----|
| **P0** | Fix bugs (uploads dir, stale data, broken dates) | App is broken without these |
| **P1** | Split routes/controllers, single DB | Foundation for everything else |
| **P2** | EJS partials/layouts | Massive duplication hurts maintainability |
| **P3** | Validation + error handling | Security and reliability |
| **P4** | Dev tooling (linting, tests, .env.example) | Developer experience |
| **P5** | New features (auth, search, pagination) | Product value |

---

## 10. Quick Wins (Can Do Right Now)

1. `mkdir -p public/uploads && echo "uploads/" >> .gitignore`
2. Fix `discription` -> `description` (find and replace in all files)
3. Fix `post.date` -> `post.created_at` in `chats.ejs` and `index.ejs`
4. Remove `uuid`, `bootstrap-icons`, `path` from `package.json`
5. Add `"start": "node app.js"` to scripts
6. Delete or comment out `/clear-database` route
7. Create `.env.example` with `MONGODB_URI` and `PORT`
