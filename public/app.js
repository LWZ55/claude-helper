// Tab navigation
const tabs = document.querySelectorAll('.tab');
const tabContents = document.querySelectorAll('.tab-content');

tabs.forEach(tab => {
  tab.addEventListener('click', () => {
    tabs.forEach(t => t.classList.remove('active'));
    tabContents.forEach(c => c.classList.remove('active'));
    
    tab.classList.add('active');
    document.getElementById(tab.dataset.tab).classList.add('active');
  });
});

// Refresh button
document.getElementById('refresh-btn').addEventListener('click', loadData);

// Format date
function formatDate(dateStr) {
  const date = new Date(dateStr);
  return date.toLocaleString();
}

// Format file size
function formatSize(bytes) {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
}

// Load all data
async function loadData() {
  loadSkills();
  loadSessions();
  loadModels();
  loadCommands();
  loadInfo();
}

// Load Skills
async function loadSkills() {
  const container = document.getElementById('skills-list');
  const countBadge = document.getElementById('skills-count');
  
  try {
    const res = await fetch('/api/skills');
    const data = await res.json();
    
    countBadge.textContent = data.skills.length;
    
    if (data.skills.length === 0) {
      container.innerHTML = '<div class="empty">No skills found. Create skills in ~/.claude/skills/</div>';
      return;
    }
    
    container.innerHTML = data.skills.map(skill => `
      <div class="card">
        <h3>
          ${skill.name}
          <span class="type-badge ${skill.type}">${skill.type}</span>
        </h3>
        <p>${skill.description}</p>
        ${skill.path ? `<div class="card-meta"><span>Path: ${skill.path}</span></div>` : ''}
      </div>
    `).join('');
  } catch (err) {
    container.innerHTML = `<div class="empty">Error loading skills: ${err.message}</div>`;
  }
}

// Load Sessions
async function loadSessions() {
  const container = document.getElementById('sessions-list');
  const countBadge = document.getElementById('sessions-count');
  
  try {
    const res = await fetch('/api/sessions');
    const data = await res.json();
    
    countBadge.textContent = data.sessions.length;
    
    if (data.sessions.length === 0) {
      container.innerHTML = '<div class="empty">No sessions found</div>';
      return;
    }
    
    container.innerHTML = data.sessions.map(session => `
      <div class="list-item">
        <div class="list-item-info">
          <h4>${session.name}</h4>
          <p>${session.type || 'session'} ${session.size ? `• ${formatSize(session.size)}` : ''}</p>
        </div>
        <div class="card-meta">
          <span>${formatDate(session.modified)}</span>
        </div>
      </div>
    `).join('');
  } catch (err) {
    container.innerHTML = `<div class="empty">Error loading sessions: ${err.message}</div>`;
  }
}

// Load Models
async function loadModels() {
  const container = document.getElementById('models-list');
  
  try {
    const res = await fetch('/api/models');
    const data = await res.json();
    
    container.innerHTML = data.models.map(model => `
      <div class="card">
        <h3>
          ${model.name}
          ${model.recommended ? '<span class="recommended">Recommended</span>' : ''}
        </h3>
        <p>${model.description}</p>
        <div class="card-meta">
          <span>${model.provider}</span>
          <span>Context: ${model.contextWindow}</span>
        </div>
      </div>
    `).join('');
  } catch (err) {
    container.innerHTML = `<div class="empty">Error loading models: ${err.message}</div>`;
  }
}

// Load Commands
async function loadCommands() {
  const container = document.getElementById('commands-list');
  
  try {
    const res = await fetch('/api/commands');
    const data = await res.json();
    
    container.innerHTML = data.commands.map(category => `
      <div class="command-category">
        <h3>${category.category}</h3>
        <table class="command-table">
          ${category.items.map(item => `
            <tr>
              <td>${item.command}</td>
              <td>${item.description}</td>
            </tr>
          `).join('')}
        </table>
      </div>
    `).join('');
  } catch (err) {
    container.innerHTML = `<div class="empty">Error loading commands: ${err.message}</div>`;
  }
}

// Load System Info
async function loadInfo() {
  const container = document.getElementById('info-content');
  
  try {
    const res = await fetch('/api/info');
    const data = await res.json();
    const info = data.info;
    
    container.innerHTML = `
      <div class="info-grid">
        <div class="info-card">
          <label>Platform</label>
          <value>${info.platform}</value>
        </div>
        <div class="info-card">
          <label>Node Version</label>
          <value>${info.nodeVersion}</value>
        </div>
        <div class="info-card">
          <label>Claude Directory</label>
          <value>${info.claudeDir}</value>
        </div>
        <div class="info-card">
          <label>Working Directory</label>
          <value>${info.cwd}</value>
        </div>
      </div>
      
      <div class="checks-list">
        <h3>File Checks</h3>
        ${Object.entries(info.fileChecks).map(([name, exists]) => `
          <div class="check-item">
            <span>${name}</span>
            <span class="check-status ${exists ? 'exists' : 'missing'}">
              ${exists ? 'Found' : 'Not found'}
            </span>
          </div>
        `).join('')}
      </div>
    `;
  } catch (err) {
    container.innerHTML = `<div class="empty">Error loading system info: ${err.message}</div>`;
  }
}

// Initial load
loadData();
