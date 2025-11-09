# Setup Instructions for macOS

Follow these steps to get your Resume Optimizer running on your Mac.

## Step 1: Check Python Installation

First, verify that Python 3 is installed:

```bash
python3 --version
```

You should see something like `Python 3.8.x` or higher. If not, install Python 3:

```bash
# Using Homebrew (recommended)
brew install python3

# Or download from python.org
```

## Step 2: Navigate to Project Directory

Open Terminal and navigate to your project:

```bash
cd /Users/vanshika/resume-optimizer
```

## Step 3: Create Virtual Environment

Create a virtual environment to isolate dependencies:

```bash
python3 -m venv venv
```

Activate the virtual environment:

```bash
source venv/bin/activate
```

You should see `(venv)` at the beginning of your terminal prompt.

## Step 4: Install Python Dependencies

Install all required packages:

```bash
pip install -r requirements.txt
```

## Step 5: Download spaCy Language Model

Download the English language model needed for NLP:

```bash
python -m spacy download en_core_web_sm
```

This may take a minute or two. Wait for the "Successfully installed" message.

## Step 6: Start the Backend Server

Open a Terminal window and make sure you're in the project directory with the virtual environment activated:

```bash
cd /Users/vanshika/resume-optimizer
source venv/bin/activate
cd backend
python app.py
```

You should see output like:
```
 * Running on http://127.0.0.1:5000
 * Debug mode: on
```

**Keep this terminal window open** - the server needs to keep running.

## Step 7: Open the Frontend

### Option A: Direct File Open (Simplest)
1. Open Finder
2. Navigate to `/Users/vanshika/resume-optimizer/frontend`
3. Double-click `index.html`
4. It will open in your default browser

### Option B: Using Python HTTP Server (Recommended)
Open a **new Terminal window** (keep the backend server running in the first one):

```bash
cd /Users/vanshika/resume-optimizer/frontend
python3 -m http.server 8000
```

Then open your browser and go to:
```
http://localhost:8000
```

## Step 8: Test the Application

1. In the browser, you should see the Resume Optimizer interface
2. Paste a sample resume in the text area (or use the example text provided)
3. Click "Analyze Resume"
4. Review the analysis results
5. Click "Find Matching Jobs" to see job matches

## Troubleshooting

### If you get "command not found: python3"
Install Python 3 using Homebrew:
```bash
brew install python3
```

### If you get "pip: command not found"
Use pip3 instead:
```bash
pip3 install -r requirements.txt
```

### If spaCy download fails
Try with sudo (though usually not needed):
```bash
python -m spacy download en_core_web_sm
```

Or if that doesn't work:
```bash
python3 -m spacy download en_core_web_sm
```

### If you see CORS errors in the browser console
- Make sure the backend server is running on port 5000
- Check that `flask-cors` is installed: `pip list | grep flask-cors`

### If the frontend can't connect to the backend
- Verify the backend is running: check the terminal where you ran `python app.py`
- Make sure you see "Running on http://127.0.0.1:5000"
- Try accessing http://localhost:5000/api/health in your browser - you should see JSON response

### Port already in use
If port 5000 is already in use, you can change it in `backend/app.py`:
```python
app.run(debug=True, port=5001)  # Change to 5001 or another port
```

## Quick Start Commands Summary

```bash
# Terminal 1: Backend Server
cd /Users/vanshika/resume-optimizer
source venv/bin/activate
cd backend
python app.py

# Terminal 2: Frontend Server (optional)
cd /Users/vanshika/resume-optimizer/frontend
python3 -m http.server 8000
```

## Stopping the Servers

- **Backend**: Press `Ctrl + C` in the terminal running `app.py`
- **Frontend**: Press `Ctrl + C` in the terminal running the HTTP server (if using Option B)

## Next Time You Use the App

1. Activate virtual environment: `source venv/bin/activate`
2. Start backend: `cd backend && python app.py`
3. Open frontend in browser (or start frontend server)

That's it! Your Resume Optimizer is ready to use! 🚀



