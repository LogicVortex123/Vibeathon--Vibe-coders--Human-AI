# File Upload Feature - Setup Guide

## ✅ What's New

You can now upload resume files directly from your computer! The app supports:
- **PDF files** (.pdf)
- **Word documents** (.docx, .doc)
- **Text files** (.txt)

## 🔧 Setup Steps

### 1. Install New Dependencies

You need to install the PDF and DOCX parsing libraries:

```bash
# Make sure your virtual environment is activated
source venv/bin/activate

# Install new packages
pip install PyPDF2 python-docx
```

Or reinstall all requirements:
```bash
pip install -r requirements.txt
```

### 2. Restart Your Backend Server

After installing the new packages, restart your Flask server:

```bash
# Stop the current server (Ctrl+C)
# Then restart:
cd backend
python app.py
```

### 3. Refresh Your Browser

Refresh the frontend page (`http://127.0.0.1:8000`) to see the new upload button.

## 📝 How to Use

1. **Upload a File:**
   - Click the upload area (dashed box with 📄 icon)
   - Select your resume file (PDF, DOCX, or TXT)
   - The file name will appear below
   - Click "Analyze Resume"

2. **Or Paste Text:**
   - Use the text area below the upload section
   - Paste your resume content
   - Click "Analyze Resume"

3. **Or Use Portfolio URL:**
   - Enter your portfolio URL
   - Click "Analyze Resume"

## 🎯 Features

- **File Size Limit:** Maximum 10MB per file
- **Supported Formats:** PDF, DOCX, DOC, TXT
- **Auto Text Extraction:** The app automatically extracts text from uploaded files
- **Easy Switching:** You can switch between file upload and text paste anytime

## ⚠️ Troubleshooting

### "PDF parsing failed" error
- Make sure PyPDF2 is installed: `pip install PyPDF2`
- Restart the backend server

### "DOCX parsing failed" error
- Make sure python-docx is installed: `pip install python-docx`
- Restart the backend server

### File not uploading
- Check file size (must be under 10MB)
- Ensure file format is PDF, DOCX, or TXT
- Make sure backend server is running

## 🚀 That's It!

You're all set! Try uploading your resume file now.


