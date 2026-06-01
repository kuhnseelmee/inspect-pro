#!/bin/bash

# start-rag.sh - Startup script for Inspect Pro RAG Proxy Service

set -e

SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
cd "$SCRIPT_DIR"

# Configuration
LOG_FILE="rag-proxy.log"
PID_FILE="rag-proxy.pid"
VENV_PATH="./.venv"
PYTHON_BIN="$VENV_PATH/bin/python"
PORT=8001

# Check if venv exists
if [ ! -d "$VENV_PATH" ]; then
    echo "Error: Virtual environment not found at $VENV_PATH"
    echo "Please run: python3 -m venv .venv && ./.venv/bin/pip install -r requirements.txt"
    exit 1
fi

# Check if port is already in use
if ss -lntp 2>/dev/null | grep -q ":$PORT "; then
    EXISTING_PID=$(ss -lntp 2>/dev/null | grep ":$PORT " | sed -e 's/.*pid=\([0-9]*\).*/\1/')
    echo "Warning: Port $PORT is already in use by process $EXISTING_PID."
    
    if [ -f "$PID_FILE" ]; then
        SAVED_PID=$(cat "$PID_FILE")
        if [ "$EXISTING_PID" == "$SAVED_PID" ]; then
            echo "Service is already running with PID $SAVED_PID."
            exit 0
        fi
    fi
    echo "Stopping existing process $EXISTING_PID on port $PORT..."
    kill $EXISTING_PID || true
    sleep 2
fi

# Set environment variable for RAG-Anything
export OPENAI_API_KEY=$(cat ../.env | grep OPENAI_API_KEY | cut -d'=' -f2)

# Ensure venv bin is in PATH for subprocesses (like mineru)
export PATH="$SCRIPT_DIR/$VENV_PATH/bin:$PATH"

echo "Starting RAG Proxy on port $PORT..."
# Using --port to ensure it hits the correct one
nohup "$VENV_PATH/bin/uvicorn" app:app --host 0.0.0.0 --port $PORT > "$LOG_FILE" 2>&1 &
NEW_PID=$!

echo $NEW_PID > "$PID_FILE"
echo "Service started in background with PID: $NEW_PID"
echo "Logs are being written to: $LOG_FILE"

# Quick check if it's still running
sleep 2
if ps -p $NEW_PID > /dev/null; then
    echo "Successfully started."
else
    echo "Error: Service failed to start. Check $LOG_FILE for details."
    exit 1
fi
