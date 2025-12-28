#!/bin/bash

# Start Python backend on port 8000
python server_python/main.py &
PYTHON_PID=$!

# Wait for Python server to start
sleep 2

# Start Vite dev server on port 5000
npm run dev:frontend

# Cleanup
kill $PYTHON_PID 2>/dev/null
