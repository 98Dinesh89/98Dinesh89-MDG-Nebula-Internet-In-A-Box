# Internet In A Box

Internet In A Box is an offline-first local community and knowledge-sharing platform designed to work entirely on a local network.

A simple LAN chat application that evolved into a platform where people connected to the same network can communicate, share files, have conversations into rooms, and search previously shared knowledge/files without relying on internet connection and user accounts.

This project displays real-time communication, local-first systems, semantic search, and light community moderation.

---

## Why?

Most communication platforms assume internet access is available.

Internet In A Box explores a different appraoch:

> "What if communication and file sharing had to work inside a local network?"

example:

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
- Offline LAN operation

### Community Features

- Create rooms
- Join rooms
- Delete owned rooms
- Room ownership tracking
- Room moderation like hiding and reporting users

### File Sharing

- Upload and share files
- Image sharing
- PDF sharing
- Download shared content

### Semantic Search

- Search previously shared documents
- Meaning based search instead of keyword matching
- Room scoped search results
- ChromaDB vector storage

### Persistence

- SQLite backed storage
- Persistent rooms, messages, file metadata, reports

### Moderation

- Hide users locally
- Unhide users
- Report users
- Report storage for future moderation tools

---

## Architecture

The system is split into two backend services.

```text
React Frontend
       │
       │  WebSocket + HTTP
       ▼
Node.js + Express
       │
 ┌─────┴─────┐
 │           │
 ▼           ▼
SQLite    FastAPI Service
                │
                ▼
            ChromaDB
```

### Node.js + Express

Responsible for:

- WebSocket communication
- Room management
- File uploads
- SQLite persistence
- REST API endpoints

### FastAPI

Responsible for:

- PDF text extraction
- Embedding generation
- Semantic search
- ChromaDB interaction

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
│   ├── components/
│   ├── hooks/
│   ├── pages/
│   ├── services/
│   └── utils/

backend/
├── routes/
├── repositories/
├── services/
├── websocket/
├── storage/
├── uploads/
└── app/
```

---

## Running the Project

### Backend

```bash
cd backend
npm install
npm run dev
```

Server runs on:

```text
http://localhost:8080
```

---

### Semantic Search Service

```bash
cd backend
python -m venv venv

# Windows
venv\Scripts\activate

pip install -r requirements.txt

uvicorn app.main:app --host 0.0.0.0 --port 8001
```

---

### Frontend

```bash
cd frontend
npm install
npm run dev
```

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

<!-- ![Search Screenshot](screenshots/search.png) -->

---
