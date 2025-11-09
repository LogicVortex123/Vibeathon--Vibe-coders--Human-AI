# Resumate - AI-Powered Resume Optimizer & Job Matcher

A practical web application that uses Natural Language Processing (NLP) to analyze resumes, provide constructive feedback, and match users to relevant job opportunities. This project demonstrates the "Human+AI" collaboration theme, where AI serves as an intelligent advisor while humans maintain control over their personal representation.

## 🚀 Features

- **Resume Analysis**: Comprehensive analysis of resume content including:
  - Skills extraction
  - Structure and formatting evaluation
  - Keyword optimization suggestions
  - Quantifiable achievements detection
  - Overall quality scoring

- **Intelligent Suggestions**: Actionable, prioritized recommendations for improvement:
  - High/Medium/Low priority categorization
  - Specific, contextual feedback
  - Clear reasoning for each suggestion

- **Job Matching**: AI-powered job matching that:
  - Analyzes resume skills and keywords
  - Matches against a curated job database
  - Provides match scores and highlights matched skills
  - Displays relevant job opportunities

- **Modern UI**: Beautiful, responsive web interface with:
  - Clean, modern design
  - Real-time analysis results
  - Interactive job matching
  - Mobile-friendly layout

## 🛠️ Tech Stack

### Backend
- **Python 3.8+**
- **Flask**: Web framework for API endpoints
- **spaCy**: NLP library for text processing and analysis
- **flask-cors**: CORS support for frontend-backend communication

### Frontend
- **HTML5**: Semantic markup
- **CSS3**: Modern styling with gradients, animations, and responsive design
- **JavaScript (ES6+)**: Dynamic UI updates and API integration

## 📋 Prerequisites

- Python 3.8 or higher
- pip (Python package manager)
- A modern web browser

## 🔧 Installation

### 1. Clone or navigate to the project directory

```bash
cd resume-optimizer
```

### 2. Create a virtual environment (recommended)

```bash
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

### 3. Install Python dependencies

```bash
pip install -r requirements.txt
```

### 4. Download spaCy language model

```bash
python -m spacy download en_core_web_sm
```

This downloads the English language model required for NLP processing.

## 🚀 Running the Application

### Start the Backend Server

```bash
cd backend
python app.py
```

The Flask server will start on `http://localhost:5000`

### Open the Frontend

1. Open `frontend/index.html` in your web browser, or
2. Use a local web server (recommended):

```bash
# Using Python's built-in server
cd frontend
python3 -m http.server 8000
```

Then navigate to `http://localhost:8000` in your browser.

## 📖 Usage

1. **Input Your Resume**:
   - Paste your resume text into the text area, or
   - Provide a portfolio URL (basic support)

2. **Analyze Resume**:
   - Click "Analyze Resume" to get comprehensive feedback
   - Review your overall score and breakdown
   - Check detected skills
   - Read through prioritized suggestions

3. **Find Job Matches**:
   - After analysis, click "Find Matching Jobs"
   - Browse matched job opportunities
   - See match scores and highlighted skills
   - Review job descriptions and requirements

4. **Take Action**:
   - Review AI suggestions and decide which to implement
   - Apply to matched jobs that interest you
   - Iterate and improve your resume based on feedback

## 🎯 How It Works

### Resume Analysis

The system analyzes resumes using multiple techniques:

1. **Skills Extraction**: Pattern matching and NLP to identify technical skills
2. **Structure Analysis**: Detects sections, bullet points, and formatting
3. **Keyword Analysis**: Evaluates action verbs, quantifiable achievements, and weak phrases
4. **Formatting Check**: Verifies contact information and readability

### Job Matching

Job matching uses:

1. **Keyword Extraction**: Identifies important terms from both resume and job descriptions
2. **Similarity Calculation**: Jaccard similarity and coverage metrics
3. **Score Ranking**: Jobs ranked by relevance score
4. **Skill Highlighting**: Shows which skills match between resume and jobs

## 📁 Project Structure

```
resume-optimizer/
├── backend/
│   ├── app.py                 # Flask API server
│   ├── resume_analyzer.py     # Resume analysis logic
│   ├── job_matcher.py         # Job matching algorithm
│   └── data/
│       └── jobs.json          # Job dataset
├── frontend/
│   ├── index.html             # Main HTML page
│   ├── styles.css             # Styling
│   └── script.js              # Frontend logic
├── requirements.txt           # Python dependencies
└── README.md                  # This file
```

## 🔌 API Endpoints

- `GET /api/health` - Health check and NLP model status
- `POST /api/analyze` - Analyze resume content
  - Body: `{ "resume_text": "...", "portfolio_url": "..." }`
- `POST /api/match-jobs` - Find matching jobs
  - Body: `{ "resume_text": "..." }`
- `GET /api/jobs` - Get all available jobs

## 🎨 Customization

### Adding More Jobs

Edit `backend/data/jobs.json` to add more job listings. Each job should have:
- `id`: Unique identifier
- `title`: Job title
- `company`: Company name
- `location`: Job location
- `type`: Employment type
- `description`: Job description
- `requirements`: Job requirements
- `skills`: Array of required skills
- `apply_url`: Application URL

### Adjusting Analysis Criteria

Modify `backend/resume_analyzer.py` to:
- Add more skill patterns
- Adjust scoring weights
- Customize suggestion logic
- Add new analysis categories

## 🤝 Human+AI Collaboration

This project emphasizes human control:

- **AI as Advisor**: Provides suggestions and insights
- **Human Decision**: User decides which suggestions to accept
- **Transparency**: Clear reasoning for each recommendation
- **Iterative Improvement**: Users can refine based on feedback

## 🐛 Troubleshooting

### spaCy Model Not Found

If you see a warning about the spaCy model:
```bash
python -m spacy download en_core_web_sm
```

### CORS Errors

Make sure `flask-cors` is installed and the backend is running on port 5000.

### No Job Matches

- Ensure `backend/data/jobs.json` exists and contains valid job data
- Check that your resume includes relevant skills and keywords

## 📝 License

This project is open source and available for educational purposes.

## 🙏 Acknowledgments

- Built with spaCy for NLP processing
- Flask for the backend API
- Modern web technologies for the frontend

---

**Built with ❤️ using AI & NLP | Human+AI Collaboration**



