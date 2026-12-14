# Music Play

A full-stack MERN music player application with drag-and-drop MP3 upload, metadata extraction, playlist playback, and user authentication.

## Features

- **Drag-and-Drop Audio Upload**: Upload `.mp3` and other supported audio files (`.wav`, `.ogg`, `.m4a`, `.flac`, `.aac`) up to 25 MB.
- **Automatic Metadata Parsing**: Extracts title, artist, album, and embedded album artwork using `music-metadata`.
- **Interactive Player**: Play/pause, seekable progress bar, next/previous track navigation, repeat toggle, and draggable player UI powered by `framer-motion`.
- **User Authentication**: Sign up and login flows with `bcrypt` password hashing and MongoDB persistence.

## Tech Stack

- **Frontend (`Client/`)**: React 18, Vite, Framer Motion, Axios, React Router, React Icons
- **Backend (`Server/`)**: Node.js, Express, MongoDB, Mongoose, Multer, bcrypt, music-metadata

## Project Structure

```text
music-play/
├── Client/          # React + Vite frontend
├── Server/          # Express + MongoDB backend
│   ├── db/          # Database connection config
│   ├── model/       # Mongoose schemas (File, User)
│   ├── router/      # API routes (/uploadsong, /getItem, /login, /signup)
│   └── uploads/     # Uploaded audio files
├── .gitignore
└── README.md
```

## Setup & Installation

### 1. Backend (`Server`)

1. Navigate to `Server` and install dependencies:
   ```bash
   cd Server
   npm install
   ```
2. Create a `.env` file in `Server/` based on `Server/.env.example`:
   ```env
   PORT=8000
   URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/<dbname>?retryWrites=true&w=majority
   CLIENT_URL=http://localhost:5173
   ```
3. Start the server:
   ```bash
   node index.js
   ```

### 2. Frontend (`Client`)

1. Navigate to `Client` and install dependencies:
   ```bash
   cd Client
   npm install
   ```
2. (Optional) Set `VITE_API_URL` in `Client/.env` if your backend is not running on `http://localhost:8000`:
   ```env
   VITE_API_URL=http://localhost:8000
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```

## Security Practices

- Never commit `.env` files or database credentials to version control.
- Uploaded files are validated by extension and MIME type, sanitized, and capped at 25 MB.
- Passwords are hashed with `bcrypt` and never returned in API responses.
