// src/app.js
import { initHelia } from '../lib/helia.js';
import { fetchAndAddToIPFS } from '../lib/fetcher.js';

let helia = null;
let unixfs = null;
let selectedFile = null;

async function initializeApp() {
  try {
    const { helia: h, uf, usesPersistent } = await initHelia();
    helia = h;
    unixfs = uf;
    console.log('Helia initialized', { usesPersistent });
    updateStorageStatus(usesPersistent);
    showMessage('IPFS node ready', 'success');
    renderHistory();
  } catch (err) {
    console.error('Failed to initialize Helia:', err);
    showMessage('Failed to initialize IPFS node: ' + err.message, 'error');
  }
}

// File upload handler
const fileDrop = document.getElementById('fileDrop');
const fileInput = document.getElementById('fileInput');
const fileName = document.getElementById('fileName');
const addFileBtn = document.getElementById('addFileBtn');

fileDrop.addEventListener('click', () => fileInput.click());

fileDrop.addEventListener('dragover', (e) => {
  e.preventDefault();
  fileDrop.classList.add('dragover');
});

fileDrop.addEventListener('dragleave', () => {
  fileDrop.classList.remove('dragover');
});

fileDrop.addEventListener('drop', (e) => {
  e.preventDefault();
  fileDrop.classList.remove('dragover');
  if (e.dataTransfer.files.length) {
    handleFileSelect(e.dataTransfer.files[0]);
  }
});

fileInput.addEventListener('change', () => {
  if (fileInput.files.length) {
    handleFileSelect(fileInput.files[0]);
  }
});

function handleFileSelect(file) {
  selectedFile = file;
  fileName.textContent = `Selected: ${file.name} (${formatSize(file.size)})`;
  addFileBtn.style.display = 'inline-block';
}

addFileBtn.addEventListener('click', async () => {
  if (!selectedFile || !helia) {
    showMessage('Select a file first', 'error');
    return;
  }
  
  addFileBtn.disabled = true;
  showMessage('Adding file to IPFS...', 'loading');
  
  try {
    const arrayBuffer = await selectedFile.arrayBuffer();
    const uint8Array = new Uint8Array(arrayBuffer);
    
    // Use addBytes for raw data, or addAll for named files
    const result = await unixfs.addBytes(uint8Array);
    const cid = result.toString();
    
    displayResult(cid);
    showMessage('File added to IPFS!', 'success');
    
    // Add to history
    const history = getHistory();
    history.unshift({
      cid,
      url: `file://${selectedFile.name}`,
      filename: selectedFile.name,
      timestamp: Date.now(),
      fileSize: selectedFile.size
    });
    if (history.length > MAX_HISTORY_ITEMS) history.pop();
    saveHistory(history);
    renderHistory();
    
  } catch (err) {
    console.error('Add file failed:', err);
    showMessage('Error: ' + err.message, 'error');
  } finally {
    addFileBtn.disabled = false;
  }
});

function formatSize(bytes) {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
}

document.getElementById('addForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!helia) {
    showMessage('IPFS node not ready yet', 'error');
    return;
  }

  const url = document.getElementById('url').value.trim();
  const filename = document.getElementById('filename').value.trim();
  const submitBtn = document.getElementById('submitBtn');

  if (!url) {
    showMessage('Please enter a URL', 'error');
    return;
  }

  if (!isValidUrl(url)) {
    showMessage('Please enter a valid URL (must start with http:// or https://)', 'error');
    return;
  }

   submitBtn.disabled = true;
   showMessage('Adding to IPFS...', 'loading');

  try {
    const cid = await fetchAndAddToIPFS(helia, unixfs, url, filename || null);
    displayResult(cid);
    showMessage('Successfully added to IPFS', 'success');

    // Add to history
    const history = getHistory();
    history.unshift({
      cid,
      url,
      filename: filename || null,
      timestamp: Date.now()
    });
    // Keep only the last MAX_HISTORY_ITEMS
    if (history.length > MAX_HISTORY_ITEMS) {
      history.pop();
    }
    saveHistory(history);
    renderHistory();
  } catch (err) {
    console.error('Add failed:', err);
    showMessage('Error: ' + err.message, 'error');
  } finally {
    submitBtn.disabled = false;
  }
});

function isValidUrl(string) {
  try {
    const url = new URL(string);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch (_) {
    return false;
  }
}

function showMessage(text, type) {
  const msg = document.getElementById('message');
  if (type === 'loading') {
    msg.innerHTML = `<span class="spinner"></span> ${text}`;
  } else {
    msg.textContent = text;
  }
  msg.className = type;
}

function displayResult(cid) {
  // Gateway preview disabled - networkRestricted
  document.getElementById('cid').textContent = cid;
  document.getElementById('gatewayLink').textContent = '(Preview unavailable - network restricted)';
  document.getElementById('gatewayLink').href = '#';
  document.getElementById('preview').style.display = 'none';
  document.getElementById('result').style.display = 'block';
}

// Copy CID functionality
document.getElementById('copyCidBtn').addEventListener('click', async () => {
  const cid = document.getElementById('cid').textContent;
  if (!cid) {
    showMessage('No CID to copy', 'error');
    return;
  }

  try {
    await navigator.clipboard.writeText(cid);
    showMessage('CID copied to clipboard!', 'success');
  } catch (err) {
    console.error('Failed to copy:', err);
    showMessage('Failed to copy CID: ' + err.message, 'error');
  }
});

function updateStorageStatus(usesPersistent) {
  const statusEl = document.getElementById('storageStatus');
  if (usesPersistent) {
    statusEl.textContent = '✓ Persistent storage (IndexedDB) enabled';
    statusEl.className = 'persistent';
  } else {
    statusEl.textContent = '⚠ Using temporary storage (browser memory) - data lost on refresh';
    statusEl.className = 'memory';
  }
}

// History management using localStorage
const HISTORY_KEY = 'url4pfs_history';
const MAX_HISTORY_ITEMS = 10;

function getHistory() {
  try {
    const stored = localStorage.getItem(HISTORY_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch (err) {
    console.error('Failed to read history:', err);
    return [];
  }
}

function saveHistory(history) {
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
  } catch (err) {
    console.error('Failed to save history:', err);
  }
}

function renderHistory() {
  const history = getHistory();
  const historyList = document.getElementById('historyList');

  if (history.length === 0) {
    historyList.innerHTML = '<div class="empty-message">No recent additions</div>';
    return;
  }

  historyList.innerHTML = history.map(item => `
    <div class="history-item">
      <div class="cid">CID: ${item.cid.substring(0, 12)}...</div>
      <div class="filename">${escapeHtml(item.filename || 'Unnamed')}</div>
      <div class="url">${item.url.startsWith('file://') ? '(Local file)' : escapeHtml(item.url)}</div>
      <div class="timestamp">${new Date(item.timestamp).toLocaleString()}${item.fileSize ? ' - ' + formatSize(item.fileSize) : ''}</div>
      <div class="view-link" style="background:#666; cursor:default;">CID Saved</div>
    </div>
  `).join('');
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

initializeApp();
