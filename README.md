# claude-helper

Claude Code helper tool with a web dashboard for managing skills, sessions, and models.

## Features

1. **Skills Dashboard** - View all available skills (built-in, custom, and CLAUDE.md configs)
2. **Session List** - Browse Claude Code sessions with metadata
3. **Available Models** - See all Claude models with context windows and recommendations
4. **Commands Reference** - Quick reference for helpful Claude Code commands and shortcuts
5. **System Info** - Check Claude directory status and file existence

## Getting Started

```bash
# Install dependencies
npm install

# Start the server
npm start

# Or for development with auto-reload
npm run dev
```

Open [http://localhost:3456](http://localhost:3456) in your browser.

## API Endpoints

| Endpoint | Description |
|----------|-------------|
| `GET /api/skills` | List all skills with descriptions |
| `GET /api/sessions` | List all sessions |
| `GET /api/models` | List available Claude models |
| `GET /api/commands` | Get helpful commands reference |
| `GET /api/info` | Get system information |

## Project Structure

```
claude-helper/
├── server.js          # Express backend
├── public/
│   ├── index.html     # Main dashboard
│   ├── styles.css     # Dark theme styles
│   └── app.js         # Frontend logic
└── package.json
```
