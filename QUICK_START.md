# Quick Start Guide - Fix Backend Connection

## The Problem
"Failed to fetch" error means the backend server is not running or not accessible.

## Solution - Start Backend Server

### Method 1: Using the Startup Script (Easiest)

**Open Terminal and run:**
```bash
cd /Users/vanshika/resume-optimizer
./start_backend.sh
```

This will:
- Activate your virtual environment
- Install missing dependencies
- Start the backend server

**Keep this terminal open!**

### Method 2: Manual Start

**Step 1: Open Terminal**

**Step 2: Navigate to project and activate virtual environment**
```bash
cd /Users/vanshika/resume-optimizer
source venv/bin/activate
```

**Step 3: Install dependencies (if needed)**
```bash
pip install -r requirements.txt
```

**Step 4: Start backend server**
```bash
cd backend
python app.py
```

You should see:
```
 * Running on http://127.0.0.1:5000
 * Debug mode: on
```

**Keep this terminal open!**

### Step 5: Start Frontend (in a NEW terminal)

**Open a NEW Terminal window:**
```bash
cd /Users/vanshika/resume-optimizer/frontend
python3 -m http.server 8000
```

### Step 6: Open in Browser

Go to: **http://127.0.0.1:8000**

## Verify Backend is Working

**In a new terminal, test:**
```bash
curl http://127.0.0.1:5000/api/health
```

Should return: `{"status":"healthy","nlp_loaded":true}`

## Common Issues

### Issue: "ModuleNotFoundError: No module named 'flask'"
**Fix:**
```bash
cd /Users/vanshika/resume-optimizer
source venv/bin/activate
pip install -r requirements.txt
```

### Issue: "Port 5000 already in use"
**Fix:**
```bash
# Kill the process
kill $(lsof -t -i:5000)
# Then start backend again
```

### Issue: "spaCy model not found"
**Fix:**
```bash
source venv/bin/activate
python -m spacy download en_core_web_sm
```

## Quick Checklist

- [ ] Virtual environment activated (`source venv/bin/activate`)
- [ ] Dependencies installed (`pip install -r requirements.txt`)
- [ ] Backend running on port 5000 (check terminal)
- [ ] Frontend running on port 8000 (check terminal)
- [ ] Browser opened to `http://127.0.0.1:8000`

## Still Not Working?

1. Check browser console (F12 or Cmd+Option+I)
2. Look for error messages in backend terminal
3. Make sure both servers are running
4. Try refreshing the page (Cmd+Shift+R)

