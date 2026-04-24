#!/bin/bash
# URL4PFS Launcher - Starts local server and opens browser

set -e

cd "$(dirname "$0")/build"

# Check for available server
if command -v python3 &> /dev/null; then
    SERVER="python3 -m http.server 8000"
elif command -v python &> /dev/null; then
    SERVER="python -m http.server 8000"
elif command -v npx &> /dev/null; then
    SERVER="npx serve -l 8000"
elif command -v php &> /dev/null; then
    SERVER="php -S localhost:8000"
else
    echo "Error: No suitable HTTP server found. Install Python 3 or Node.js."
    exit 1
fi

echo "Starting URL4PFS..."
echo "Server will run at: http://localhost:8000/index.html"
echo "Press Ctrl+C to stop the server."
echo ""

# Start server in background
$SERVER &

# Wait a moment for server to start
sleep 2

# Try to open browser automatically
if command -v open &> /dev/null; then
    open http://localhost:8000/index.html  # macOS
elif command -v xdg-open &> /dev/null; then
    xdg-open http://localhost:8000/index.html  # Linux
elif command -v start &> /dev/null; then
    start http://localhost:8000/index.html  # Windows
else
    echo "Please open your browser and go to: http://localhost:8000/index.html"
fi

# Wait for server (keep script running)
wait
