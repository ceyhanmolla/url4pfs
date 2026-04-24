// lib/fetcher.js

function sanitizeFilename(filename) {
  // Remove path traversal attempts and normalize
  const basename = filename.split('/').pop().split('\\').pop();
  // Remove any null bytes or control characters
  const clean = basename.replace(/[\0-\x1F\x7F]/g, '');
  // Limit length to reasonable size
  return clean.substring(0, 255) || 'download';
}

// Direct fetch (no proxy) - user's network must allow external requests
export async function fetchAndAddToIPFS(helia, unixfs, url, filename = null) {
  // Try direct first
  let response;
  let lastError = 'Unknown error';
  
  try {
    response = await fetch(url);
  } catch (err) {
    // Direct fetch failed - try proxies
    const proxies = [
      'https://api.allorigins.win/raw?url=',
      'https://corsproxy.io/?',
    ];
    
    for (const proxy of proxies) {
      try {
        response = await fetch(proxy + encodeURIComponent(url));
        if (response.ok) break;
      } catch (e) {
        lastError = e.message;
      }
    }
  }
  
  if (!response || !response.ok) {
    throw new Error(`Failed to fetch: ${lastError}`);
  }
  
  const content = await response.arrayBuffer();
  if (content.byteLength === 0) {
    throw new Error('Empty content');
  }

  const safeFilename = filename ? sanitizeFilename(filename) : null;
  if (safeFilename) {
    const result = await unixfs.add({ path: safeFilename, content });
    return result.cid;
  }
  const result = await unixfs.add(content);
  return result.cid;
}
