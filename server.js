const express = require('express');
const path = require('path');
const fs = require('fs');
const os = require('os');

const app = express();
const PORT = process.env.PORT || 3456;

// Serve static files
app.use(express.static(path.join(__dirname, 'public')));

// Claude data directory
const CLAUDE_DIR = path.join(os.homedir(), '.claude');

// ============================================================
// API: Get Skills
// ============================================================
app.get('/api/skills', (req, res) => {
  const skills = [];
  
  // Check for skills directory
  const skillsDir = path.join(CLAUDE_DIR, 'skills');
  if (fs.existsSync(skillsDir)) {
    try {
      const entries = fs.readdirSync(skillsDir, { withFileTypes: true });
      for (const entry of entries) {
        if (entry.isDirectory()) {
          const skillPath = path.join(skillsDir, entry.name);
          const skillData = readSkill(skillPath, entry.name);
          if (skillData) skills.push(skillData);
        } else if (entry.name.endsWith('.md')) {
          const name = entry.name.replace('.md', '');
          const filePath = path.join(skillsDir, entry.name);
          const content = fs.readFileSync(filePath, 'utf-8');
          skills.push({
            name,
            description: extractDescription(content),
            content: content.substring(0, 500),
            type: 'file'
          });
        }
      }
    } catch (err) {
      console.error('Error reading skills:', err.message);
    }
  }

  // Check for CLAUDE.md in common locations
  const claudeMdLocations = [
    path.join(process.cwd(), 'CLAUDE.md'),
    path.join(os.homedir(), 'CLAUDE.md'),
  ];
  
  for (const loc of claudeMdLocations) {
    if (fs.existsSync(loc)) {
      try {
        const content = fs.readFileSync(loc, 'utf-8');
        skills.push({
          name: 'CLAUDE.md',
          description: extractDescription(content),
          content: content.substring(0, 500),
          type: 'global-config',
          path: loc
        });
      } catch (err) {
        console.error('Error reading CLAUDE.md:', err.message);
      }
    }
  }

  // Include built-in skill references
  const builtInSkills = [
    {
      name: 'skill-creator',
      description: 'Create and manage custom skills for Claude Code',
      type: 'built-in'
    },
    {
      name: 'memory',
      description: 'Store and recall information across sessions using MEMORY.md',
      type: 'built-in'
    }
  ];

  res.json({ skills: [...builtInSkills, ...skills] });
});

function readSkill(skillPath, name) {
  const files = ['SKILL.md', 'skill.md', 'README.md', 'index.md'];
  for (const file of files) {
    const filePath = path.join(skillPath, file);
    if (fs.existsSync(filePath)) {
      const content = fs.readFileSync(filePath, 'utf-8');
      return {
        name,
        description: extractDescription(content),
        content: content.substring(0, 500),
        type: 'custom',
        path: skillPath
      };
    }
  }
  return null;
}

function extractDescription(content) {
  const lines = content.split('\n');
  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed && !trimmed.startsWith('#')) {
      return trimmed.substring(0, 150);
    }
  }
  return 'No description available';
}

// ============================================================
// API: Get Sessions
// ============================================================
app.get('/api/sessions', (req, res) => {
  const sessions = [];
  
  // Check for sessions directory
  const sessionsDir = path.join(CLAUDE_DIR, 'sessions');
  if (fs.existsSync(sessionsDir)) {
    try {
      const files = fs.readdirSync(sessionsDir);
      for (const file of files) {
        if (file.endsWith('.json') || file.endsWith('.jsonl')) {
          const filePath = path.join(sessionsDir, file);
          const stat = fs.statSync(filePath);
          sessions.push({
            id: file.replace(/\.(json|jsonl)$/, ''),
            name: file,
            modified: stat.mtime,
            size: stat.size,
            path: filePath
          });
        }
      }
    } catch (err) {
      console.error('Error reading sessions:', err.message);
    }
  }

  // Check for sqlite database (newer Claude Code versions)
  const dbPath = path.join(CLAUDE_DIR, 'settings.json');
  if (fs.existsSync(dbPath)) {
    try {
      const settings = JSON.parse(fs.readFileSync(dbPath, 'utf-8'));
      sessions.push({
        id: 'settings',
        name: 'Claude Settings',
        modified: fs.statSync(dbPath).mtime,
        type: 'settings'
      });
    } catch (err) {
      console.error('Error reading settings:', err.message);
    }
  }

  // Sort by modified date (newest first)
  sessions.sort((a, b) => new Date(b.modified) - new Date(a.modified));

  res.json({ sessions });
});

// ============================================================
// API: Get Available Models
// ============================================================
app.get('/api/models', (req, res) => {
  const models = [
    {
      id: 'claude-sonnet-4-20250514',
      name: 'Claude Sonnet 4',
      provider: 'Anthropic',
      description: 'Latest Claude Sonnet model - balanced performance and speed',
      contextWindow: '200K tokens',
      recommended: true
    },
    {
      id: 'claude-opus-4-20250514',
      name: 'Claude Opus 4',
      provider: 'Anthropic',
      description: 'Most capable Claude model for complex tasks',
      contextWindow: '200K tokens',
      recommended: false
    },
    {
      id: 'claude-3-5-sonnet-20241022',
      name: 'Claude 3.5 Sonnet',
      provider: 'Anthropic',
      description: 'Previous generation Sonnet - still excellent',
      contextWindow: '200K tokens',
      recommended: false
    },
    {
      id: 'claude-3-5-haiku-20241022',
      name: 'Claude 3.5 Haiku',
      provider: 'Anthropic',
      description: 'Fast and cost-effective for simpler tasks',
      contextWindow: '200K tokens',
      recommended: false
    },
    {
      id: 'claude-3-opus-20240229',
      name: 'Claude 3 Opus',
      provider: 'Anthropic',
      description: 'Previous generation Opus model',
      contextWindow: '200K tokens',
      recommended: false
    }
  ];

  res.json({ models });
});

// ============================================================
// API: Get Helpful Commands Reference
// ============================================================
app.get('/api/commands', (req, res) => {
  const commands = [
    {
      category: 'Session Management',
      items: [
        { command: '/clear', description: 'Clear the conversation history' },
        { command: '/compact', description: 'Compact the conversation to save context' },
        { command: '/reset', description: 'Reset the current session' },
        { command: '/quit or /exit', description: 'Exit Claude Code' }
      ]
    },
    {
      category: 'Slash Commands',
      items: [
        { command: '/help', description: 'Show available commands' },
        { command: '/skills', description: 'List available skills' },
        { command: '/models', description: 'Switch to a different model' },
        { command: '/settings', description: 'View or modify settings' }
      ]
    },
    {
      category: 'Keyboard Shortcuts',
      items: [
        { command: 'Ctrl+C', description: 'Cancel current operation' },
        { command: 'Ctrl+D', description: 'Send EOF / exit' },
        { command: 'Up/Down arrows', description: 'Navigate command history' },
        { command: 'Tab', description: 'Auto-complete file paths' }
      ]
    },
    {
      category: 'Useful Patterns',
      items: [
        { command: '@filename', description: 'Reference a file in your prompt' },
        { command: '!!<command>', description: 'Run a shell command' },
        { command: 'Edit <file>', description: 'Ask Claude to edit a specific file' },
        { command: 'Explain <code>', description: 'Ask Claude to explain code' }
      ]
    }
  ];

  res.json({ commands });
});

// ============================================================
// API: Get System Info
// ============================================================
app.get('/api/info', (req, res) => {
  const info = {
    claudeDir: CLAUDE_DIR,
    claudeDirExists: fs.existsSync(CLAUDE_DIR),
    cwd: process.cwd(),
    platform: os.platform(),
    nodeVersion: process.version,
    timestamp: new Date().toISOString()
  };

  // Check for common Claude files
  const checks = {
    'settings.json': fs.existsSync(path.join(CLAUDE_DIR, 'settings.json')),
    'skills/': fs.existsSync(path.join(CLAUDE_DIR, 'skills')),
    'sessions/': fs.existsSync(path.join(CLAUDE_DIR, 'sessions')),
    'CLAUDE.md (cwd)': fs.existsSync(path.join(process.cwd(), 'CLAUDE.md')),
    'CLAUDE.md (home)': fs.existsSync(path.join(os.homedir(), 'CLAUDE.md')),
  };
  info.fileChecks = checks;

  res.json({ info });
});

// Start server
app.listen(PORT, () => {
  console.log(`Claude Helper running at http://localhost:${PORT}`);
});
