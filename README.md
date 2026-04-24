# URL4PFS

A modern, browser-native IPFS file uploader. Add any file or URL to IPFS directly from your browser - no installation required.

![URL4PFS Interface](Application.png)

## Features

- **Zero Installation** - Runs entirely in the browser
- **Local File Upload** - Drag & drop or select files from your computer
- **URL Import** - Add files from any URL to IPFS
- **Persistent Storage** - Uses IndexedDB for storage (with memory fallback)
- **History Tracking** - Keeps track of your recent IPFS additions
- **Modern UI** - Premium glass-effect design with animations

## Quick Start

```bash
# Install dependencies
make install

# Build
make build

# Run locally
make run
```

Then open http://localhost:8000 in your browser.

## Usage

### Add a Local File

1. Drag & drop a file onto the drop zone (or click to select)
2. Click "Add File to IPFS"
3. Copy the generated CID

### Add from URL

1. Enter a URL (must be publicly accessible)
2. Optionally specify a filename
3. Click "Add to IPFS"

## System Requirements

- Modern browser (Chrome, Firefox, Edge, Safari)
- Internet connection required for URL imports (not for local files)

## Technical Details

- **IPFS Implementation**: @helia/http (HTTP-only, lightweight)
- **Storage**: blockstore-core (memory) or blockstore-idb (IndexedDB)
- **File Format**: UnixFS
- **Bundle Size**: ~1.1MB (bundled, no external dependencies)

## Project Structure

```
url4pfs/
├── src/
│   └── app.js          # Application logic
├── lib/
│   ├── helia.js        # Helia initialization
│   └── fetcher.js      # URL fetching
├── tests/
│   └── app.test.html  # Manual tests
├── build/              # Production build
├── index.html         # Main UI
├── package.json
├── Makefile
├── build.sh
└── README.md
```

## License

MIT

---

Add files to IPFS instantly - no software installation required.