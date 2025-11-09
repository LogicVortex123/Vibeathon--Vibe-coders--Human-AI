#!/bin/bash

# Navigate to project directory
cd /Users/vanshika/resume-optimizer

# Activate virtual environment
source venv/bin/activate

# Check if dependencies are installed
echo "Checking dependencies..."
pip install -q -r requirements.txt

# Navigate to backend
cd backend

# Start the Flask server
echo "Starting backend server on http://127.0.0.1:5000"
echo "Press Ctrl+C to stop the server"
python app.py

