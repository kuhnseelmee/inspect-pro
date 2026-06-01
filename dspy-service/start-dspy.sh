#!/bin/bash

# start-dspy.sh - Robust startup script for Inspect Pro DSPy Service

set -e

SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
cd "$SCRIPT_DIR"

# Configuration
LOG_FILE="dspy-service.log"
PID_FILE="dspy-service.pid"
VENV_PATH="./venv"
PYTHON_BIN="$VENV_PATH/bin/python"
MAIN_APP="api/main.py"
PORT=8000

# Check if venv exists
if [ ! -d "$VENV_PATH" ]; then
    echo "Error: Virtual environment not found at $VENV_PATH"
    echo "Please run: python3 -m venv venv && ./venv/bin/pip install -r requirements.txt"
    exit 1
fi

# Check if port is already in use
if ss -lntp | grep -q ":$PORT "; then
    EXISTING_PID=$(ss -lntp | grep ":$PORT " | sed -e 's/.*pid=\([0-9]*\).*/\1/')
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

# Ensure log directory exists if configured elsewhere, 
# but here we just write to the current dir log file.

echo "Starting DSPy Service on port $PORT..."
nohup "$PYTHON_BIN" "$MAIN_APP" > "$LOG_FILE" 2>&1 &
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
