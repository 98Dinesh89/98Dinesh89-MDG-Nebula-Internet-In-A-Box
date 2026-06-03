# Internet In A Box

Internet In A Box is an offline-first local community and knowledge-sharing platform designed to work entirely on a local network.

A simple LAN chat application that evolved into a platform where people connected to the same network can communicate, share files, have conversations into rooms, and search previously shared knowledge/files without relying on internet connection and user accounts.

This project displays real-time communication, local-first systems, semantic search, and light community moderation.

---

## Why?

Most communication platforms assume internet access is available.

Internet In A Box explores a different appraoch:

> "What if communication and file sharing had to work inside a local network?"

example uses:

- College bhavan and campus networks
- Classrooms and study groups
- Events and workshops
- Emergency communication networks
- Corporate environments
- Community hotspots (mall, caffe)

Users can join a room with only a username and can immediately start participating.

---

## Features

### Realtime Communication

- Room based chat 
- WebSocket powered messaging
- Join and leave notifications
- Works entirely on LAN without internet
- SQLite backed storage (Persistent chat history via SQLite)

### Community Features

- Create rooms
- Join rooms
- Delete owned rooms
- Room ownership tracking
- Room moderation like hiding and reporting users
- Online users list in rooms

### File Sharing

- Upload and share files
- Image sharing
- PDF sharing
- Download shared content

### Semantic Search

- Search previously shared documents
- Meaning based search instead of keyword matching
- Powered by sentence-transformers running locally
- Room scoped search results
- ChromaDB vector storage

### Moderation

- Hide users locally
- Unhide users
- Report users
- Report storage for future moderation tools

---

## Architecture

Two backend services running on the same machine.

```text
React Frontend (Vite)
        │
        │  WebSocket + HTTP REST
        ▼
Node.js + Express  ──────────  SQLite
        │                      (messages, files,
        │  HTTP                 rooms, reports)
        ▼
FastAPI + sentence-transformers
        │
        ▼
ChromaDB (local vector storage)
        │
        ▼
  uploads/ (files on disk)
```

**Node.js** handles all realtime communication (WebSockets), file uploads,
room management, and SQLite persistence.

**FastAPI** handles everything AI — text extraction from PDFs, embedding
generation using a local model (~80MB, runs on CPU, no internet), and
vector similarity search via ChromaDB.

---

## Tech Stack

### Frontend

- React
- Vite

### Backend

- Node.js
- Express
- WebSockets 

### Search Service

- FastAPI
- Sentence Transformers
- ChromaDB
- pdfplumber

### Storage

- SQLite

---

## Project Structure

```text
frontend/
├── src/
│   ├── components/    UI components
│   ├── hooks/         useWebSocket, useSession, useHiddenUsers, useIsMobile
│   ├── pages/         LobbyPage, ChatPage
│   └── services/      websocketService.js
backend/
├── handlers/          WebSocket message handlers
├── routes/            Express REST routes
├── repositories/      SQLite data access layer
├── services/          Room deletion cascade
├── websocket/         WS server and room management
├── storage/           SQLite schema and connection
├── config/            multer configuration
├── uploads/           Uploaded files (gitignored)
└── app/               FastAPI Python service
├── embedding/     sentence-transformers wrapper
├── indexing/      PDF extraction + ChromaDB
├── models/        Pydantic schemas
└── search/        FastAPI routes
```

---

## Running the Project

### 1. Backend

```bash
cd backend
npm install
npm run dev
```

Runs on `http://0.0.0.0:8080`


---

### 2. Semantic Search Service

```bash
cd backend
python -m venv venv

# Windows
venv\Scripts\activate
# Mac/Linux
source venv/bin/activate

pip install -r requirements.txt

uvicorn app.main:app --host 0.0.0.0 --port 8001 --reload

First run downloads the embedding model (~80MB). Subsequent runs use cache.
```

---

### 3. Frontend

```bash
cd frontend
npm install
npm run dev -- --host

```
open the Network URL. 
open the same URL in another device connected with the same wifi.

wifi network/data (not the wifi) can be turned off once the url are open.

If the network URL does not work on other device then do this:

Find your machine's local IP (run `ipconfig` on Windows, `ifconfig` on Mac/Linux).

Open `http://<your-local-ip>:5173` on any device connected to the same network.


---

## How Semantic Search Works

When a PDF is uploaded:

```text
Upload PDF
    ↓
Extract Text
    ↓
Generate Embedding
    ↓
Store in ChromaDB
```

When a user searches:

```text
Search Query
    ↓
Generate Query Embedding
    ↓
Vector Similarity Search
    ↓
Return Relevant Documents
```

This allows search based on meaning rather than exact keywords.

---

## Current Limitations

- No authentication system
- No network auto-discovery (mDNS)
- No advanced moderation tools
- Designed for local networks rather than internet-scale deployment

---

## Future Ideas

- Room tags and categories
- Advanced community moderation tools
- Emergency broadcast mode
- Network auto-discovery
- Improved semantic retrieval (for text chats)
- Enhanced room management

---

## Screenshots

### Lobby

![Lobby Screenshot](screenshots/Screenshot%202026-06-03%20162911.png)

### Chat Room

![Chat Screenshot](screenshots/Screenshot%202026-06-03%20163020.png)

### Semantic Search

![Search Screenshot](screenshots/Screenshot%202026-06-03%20165638.png)

---
