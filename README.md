# NoteApp

Eine OneNote-inspirierte Notiz-Webapplikation mit Rich-Text-Editor, Benutzer-Authentifizierung und Docker-Deployment.

## Features

- **Notebook/Section/Page-Hierarchie** – Organisationsstruktur wie in Microsoft OneNote
- **Rich-Text-Editor** – Fett, Kursiv, Unterstrichen, Überschriften, Listen, Checklisten, Tabellen, Code-Blöcke, Highlighting
- **Auto-Save** – Automatisches Speichern nach 500ms Inaktivität
- **Volltextsuche** – Suche über alle Notizen mit Ergebnis-Snippets
- **Dark/Light Theme** – Umschaltbar, Einstellung wird gespeichert
- **Benutzer-Authentifizierung** – Registrierung und Login mit JWT
- **Farbcodierte** Notizbücher und Sektionen
- **Kontextmenü** – Rechtsklick zum Umbenennen/Löschen

## Tech Stack

| Komponente | Technologie |
|------------|-------------|
| Frontend | React 18, TypeScript, Vite, TipTap |
| Backend | Node.js, Express, TypeScript, Prisma ORM |
| Datenbank | PostgreSQL 16 |
| Auth | JWT + bcrypt |
| Deployment | Docker Compose (3 Services) |

## Schnellstart

```bash
docker-compose up --build -d
```

Die App ist dann unter **http://localhost:8080** erreichbar.

### Demo-Account

Beim ersten Start mit leerer Datenbank kann über das Seed-Script ein Demo-User erstellt werden:

```bash
docker-compose exec backend npx ts-node prisma/seed.ts
```

Login: `demo` / `demo`

## Architektur

```
Browser :8080 → nginx (SPA + /api Proxy) → Express :3001 → PostgreSQL :5432
```

### Services

| Service | Port | Beschreibung |
|---------|------|-------------|
| `frontend` | 8080 | nginx mit React-SPA, leitet `/api/*` an Backend weiter |
| `backend` | 3001 | Express REST-API mit JWT-Auth |
| `postgres` | 5432 | PostgreSQL mit persistentem Volume |

### Datenmodell

```
User → Notebook → Section → Page
```

- **User** – username (unique), Passwort (bcrypt-Hash)
- **Notebook** – Name, Farbe, Sortierung, gehört einem User
- **Section** – Name, Farbe, Sortierung, gehört zu einem Notebook
- **Page** – Titel, Inhalt (TipTap JSON), Plaintext (für Suche), gehört zu einer Section

## API Endpunkte

### Auth (öffentlich)
| Methode | Endpunkt | Beschreibung |
|---------|----------|-------------|
| POST | `/api/auth/register` | Registrierung (username, password) |
| POST | `/api/auth/login` | Login → JWT Token |
| GET | `/api/auth/me` | Aktueller User |

### Geschützte Endpunkte (JWT erforderlich)
| Methode | Endpunkt | Beschreibung |
|---------|----------|-------------|
| GET/POST | `/api/notebooks` | Notizbücher auflisten/erstellen |
| PUT/DELETE | `/api/notebooks/:id` | Notizbuch bearbeiten/löschen |
| GET/POST | `/api/sections` | Sektionen auflisten/erstellen |
| PUT/DELETE | `/api/sections/:id` | Sektion bearbeiten/löschen |
| GET/POST | `/api/pages` | Seiten auflisten/erstellen |
| GET/PUT/DELETE | `/api/pages/:id` | Seite abrufen/speichern/löschen |
| GET | `/api/search?q=` | Volltextsuche |

## Projektstruktur

```
note-app/
├── docker-compose.yml
├── .env
├── frontend/
│   ├── Dockerfile              # Multi-stage: Node Build → nginx
│   ├── nginx.conf              # SPA-Routing + /api Proxy
│   └── src/
│       ├── components/
│       │   ├── Auth/           # Login/Register
│       │   ├── Layout/         # Header, AppLayout
│       │   ├── Sidebar/        # Notebook/Section-Navigation
│       │   ├── PageList/       # Seitenliste
│       │   └── Editor/         # TipTap Editor + Toolbar
│       ├── store/              # AuthContext, AppContext
│       ├── api/client.ts       # API-Client mit JWT-Header
│       └── styles/             # Themes, Globals, Editor-CSS
└── backend/
    ├── Dockerfile
    ├── prisma/
    │   ├── schema.prisma       # Datenmodell
    │   ├── seed.ts             # Demo-Daten
    │   └── migrations/
    └── src/
        ├── routes/             # auth, notebooks, sections, pages, search
        ├── middleware/          # auth (JWT), errorHandler
        └── lib/prisma.ts       # Prisma Client
```

## Entwicklung

### Voraussetzungen
- Docker & Docker Compose
- Node.js 20+ (für lokale Entwicklung)

### Lokale Entwicklung ohne Docker

```bash
# Backend
cd backend
npm install
DATABASE_URL="postgresql://noteapp:noteapp_secret@localhost:5432/noteapp" npx prisma migrate dev
npm run dev

# Frontend (separates Terminal)
cd frontend
npm install
npm run dev
```

### Nützliche Befehle

```bash
# Container starten
docker-compose up --build -d

# Container stoppen
docker-compose down

# Logs ansehen
docker-compose logs -f backend

# Datenbank zurücksetzen (Achtung: löscht alle Daten)
docker-compose down -v
docker-compose up --build -d
```

## Umgebungsvariablen

Definiert in `.env`:

| Variable | Beschreibung | Default |
|----------|-------------|---------|
| `POSTGRES_USER` | PostgreSQL Benutzer | `noteapp` |
| `POSTGRES_PASSWORD` | PostgreSQL Passwort | `noteapp_secret` |
| `POSTGRES_DB` | Datenbankname | `noteapp` |
| `DATABASE_URL` | Prisma Connection String | siehe `.env` |
