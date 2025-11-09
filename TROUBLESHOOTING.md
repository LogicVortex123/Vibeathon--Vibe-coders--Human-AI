# Troubleshooting Guide - Resumate

## Quick Fixes

### 1. Check if servers are running

**Backend (Port 5000):**
```bash
# Check if running
lsof -i :5000

# If not running, start it:
cd /Users/vanshika/resume-optimizer
source venv/bin/activate
cd backend
python app.py
```

**Frontend (Port 8000):**
```bash
# Check if running
lsof -i :8000

# If not running, start it:
cd /Users/vanshika/resume-optimizer/frontend
python3 -m http.server 8000
```

### 2. Common Issues

#### Issue: "Error analyzing resume" or "Cannot connect to backend"
**Solution:**
- Make sure backend is running on port 5000
- Check terminal for errors
- Restart backend: `Ctrl+C` then `python app.py` again

#### Issue: Page loads but buttons don't work
**Solution:**
- Open browser Developer Tools (Cmd+Option+I on Mac)
- Check Console tab for JavaScript errors
- Check Network tab to see if API calls are failing

#### Issue: CORS errors in console
**Solution:**
- Make sure backend has CORS enabled (already configured)
- Restart backend server
- Make sure you're accessing via `http://127.0.0.1:8000` not `file://`

#### Issue: "PDF parsing failed" or "DOCX parsing failed"
**Solution:**
```bash
# Install missing libraries
pip install PyPDF2 python-docx
# Restart backend
```

### 3. Verify Everything Works

1. **Backend Health Check:**
   ```bash
   curl http://127.0.0.1:5000/api/health
   ```
   Should return: `{"status":"healthy","nlp_loaded":true}`

2. **Frontend Check:**
   - Open: `http://127.0.0.1:8000`
   - Should see Resumate logo and upload area

3. **Test Upload:**
   - Upload a PDF/DOCX/TXT file
   - Click "Analyze Resume"
   - Should see analysis results

### 4. Reset Everything

If nothing works, restart both servers:

```bash
# Terminal 1 - Backend
cd /Users/vanshika/resume-optimizer
source venv/bin/activate
cd backend
python app.py

# Terminal 2 - Frontend  
cd /Users/vanshika/resume-optimizer/frontend
python3 -m http.server 8000
```

Then open: `http://127.0.0.1:8000`

### 5. Check Browser Console

1. Open browser Developer Tools (F12 or Cmd+Option+I)
2. Go to Console tab
3. Look for red error messages
4. Share the error message for help

### 6. Port Conflicts

If ports are in use:
```bash
# Kill process on port 5000
kill $(lsof -t -i:5000)

# Kill process on port 8000
kill $(lsof -t -i:8000)
```

Then restart servers.

