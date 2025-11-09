const API_BASE_URL = 'http://127.0.0.1:5001/api';

async function detectApiBaseUrl() {
  try {
    const saved = (typeof localStorage !== 'undefined' && localStorage.getItem('API_BASE_URL')) || null;
    const host = (typeof window !== 'undefined' && window.location.hostname) || '127.0.0.1';
    const protocol = (typeof window !== 'undefined' && window.location.protocol) || 'http:';
    const candidates = [
      typeof window !== 'undefined' && window.API_BASE_URL ? window.API_BASE_URL : null,
      saved,
      `${protocol}//${host}:5001/api`,
      `${protocol}//127.0.0.1:5001/api`,
      `${protocol}//${host}:5000/api`,
      `${protocol}//127.0.0.1:5000/api`,
    ].filter(Boolean);

    const withTimeout = (url, ms = 1500) => {
      const controller = new AbortController();
      const t = setTimeout(() => controller.abort(), ms);
      return fetch(`${url}/health`, { signal: controller.signal })
        .finally(() => clearTimeout(t));
    };

    for (const base of candidates) {
      try {
        const res = await withTimeout(base, 1500);
        if (res && res.ok) {
          API_BASE_URL = base;
          if (typeof window !== 'undefined') window.API_BASE_URL = base;
          if (typeof localStorage !== 'undefined') localStorage.setItem('API_BASE_URL', base);
          return base;
        }

async function fetchAndDisplayPeople(companies, keywords) {
    try {
        const resp = await fetch(`${API_BASE_URL}/company-people`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ companies, keywords })
        });
        if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
        const data = await resp.json();
        displayPeople(data.people_by_company || {}, data.note || null);
    } catch (e) {
        console.warn('People lookup failed or not configured.');
    }
}

function displayPeople(peopleByCompany, note) {
    const section = document.getElementById('peopleSection');
    const list = document.getElementById('peopleList');
    const noteEl = document.getElementById('peopleNote');
    list.innerHTML = '';
    const companies = Object.keys(peopleByCompany || {});
    if (!companies.length) {
        section.style.display = 'none';
        if (noteEl) noteEl.textContent = note || '';
        return;
    }
    section.style.display = 'block';
    companies.forEach(c => {
        const people = peopleByCompany[c] || [];
        const wrapper = document.createElement('div');
        wrapper.className = 'job-card';
        wrapper.innerHTML = `
            <div class="job-header">
                <div class="job-title-company">
                    <div class="job-title">${escapeHtml(c)}</div>
                    <div class="job-company">People</div>
                </div>
            </div>
            <div class="job-description">
                ${people.length ? '' : 'No public profiles found.'}
            </div>
            ${people.length ? `
                <div class="job-requirements">
                    <div class="job-skills">
                        ${people.map(p => `<a class="job-skill" href="${escapeHtml(p.profile_url||'#')}" target="_blank" rel="noopener noreferrer" title="${escapeHtml(p.headline||'')}">${escapeHtml(p.name||'Profile')}</a>`).join('')}
                    </div>
                </div>
            ` : ''}
        `;
        list.appendChild(wrapper);
    });
    if (noteEl) noteEl.textContent = note || '';
}
      } catch (_) { /* try next */ }
    }
    return API_BASE_URL;
  } catch (_) {
    return API_BASE_URL;
  }
}

let currentResumeText = '';

// DOM Elements
const resumeForm = document.getElementById('resumeForm');
const analyzeBtn = document.getElementById('analyzeBtn');
const matchJobsBtn = document.getElementById('matchJobsBtn');
const analysisSection = document.getElementById('analysisSection');
const jobMatchesSection = document.getElementById('jobMatchesSection');
const resumeFileInput = document.getElementById('resumeFile');
const fileNameDisplay = document.getElementById('fileName');
const pastedTextInput = document.getElementById('pastedText');

// File upload handler
resumeFileInput.addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    // Show file name
    fileNameDisplay.innerHTML = `
        <span>📄 ${file.name}</span>
        <span class="file-remove" onclick="clearFile()">✕</span>
    `;
    fileNameDisplay.style.display = 'flex';
});

// Clear file function
window.clearFile = function() {
    resumeFileInput.value = '';
    fileNameDisplay.style.display = 'none';
};

if (false) {}

// Form submission handler
resumeForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const resumeFile = resumeFileInput.files[0];
    const portfolioUrl = document.getElementById('portfolioUrl').value.trim();
    
    if (!resumeFile && !portfolioUrl && !(pastedTextInput && pastedTextInput.value.trim())) {
        alert('Please upload a TXT file or paste your resume text');
        return;
    }

    setButtonLoading(analyzeBtn, true);
    try {
        // Prefer pasted text to backend (JSON)
        const pasted = (pastedTextInput && pastedTextInput.value.trim()) || '';
        if (pasted) {
            const resp = await fetch(`${API_BASE_URL}/analyze`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ resume_text: pasted })
            });
            if (!resp.ok) throw new Error((await resp.json().catch(()=>({error:''}))).error || `HTTP ${resp.status}`);
            const data = await resp.json();
            currentResumeText = data.extracted_text || pasted;
            displayAnalysisResults(data);
            matchJobsBtn.disabled = false;
            return;
        }

        // Otherwise, upload file to backend
        if (resumeFile || portfolioUrl) {
            const formData = new FormData();
            if (resumeFile) formData.append('resume_file', resumeFile);
            if (portfolioUrl) formData.append('portfolio_url', portfolioUrl);
            const resp = await fetch(`${API_BASE_URL}/analyze`, { method: 'POST', body: formData });
            if (!resp.ok) throw new Error((await resp.json().catch(()=>({error:''}))).error || `HTTP ${resp.status}`);
            const data = await resp.json();
            currentResumeText = data.extracted_text || data.resume_text || '';
            displayAnalysisResults(data);
            matchJobsBtn.disabled = false;
            return;
        }
    } catch (error) {
        console.error('Error analyzing resume:', error);
        // Fallback to local analyze if backend fails and we have pasted text or TXT
        const pasted = (pastedTextInput && pastedTextInput.value.trim()) || '';
        if (pasted) {
            const data = analyzeLocally(pasted);
            currentResumeText = pasted;
            displayAnalysisResults(data);
            matchJobsBtn.disabled = true;
        } else if (resumeFile && (resumeFile.name.split('.').pop()||'').toLowerCase()==='txt') {
            const text = await readFileText(resumeFile);
            const data = analyzeLocally(text);
            currentResumeText = text;
            displayAnalysisResults(data);
            matchJobsBtn.disabled = true;
        } else {
            alert(`Error analyzing resume: ${error.message || error}`);
        }
    } finally {
        setButtonLoading(analyzeBtn, false);
    }
});

// Job matching handler
matchJobsBtn.addEventListener('click', async () => {
    if (!currentResumeText) {
        alert('Please analyze your resume first');
        return;
    }
    setButtonLoading(matchJobsBtn, true);
    try {
        const resp = await fetch(`${API_BASE_URL}/match-jobs`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ resume_text: currentResumeText })
        });
        if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
        const data = await resp.json();
        displayJobMatches(data.matches);
        // After jobs, fetch people by companies
        const companies = Array.from(new Set((data.matches||[]).map(m => m.company).filter(Boolean)));
        if (companies.length) {
            await fetchAndDisplayPeople(companies, (data.matches[0] && data.matches[0].title) || '');
        }
    } catch (error) {
        console.error('Error matching jobs:', error);
        alert(`Error matching jobs. Make sure the backend server is running on ${API_BASE_URL.replace('/api','')}`);
    } finally {
        setButtonLoading(matchJobsBtn, false);
    }
});

// Display analysis results
function displayAnalysisResults(data) {
    // Show analysis section
    analysisSection.style.display = 'block';
    
    // Scroll to results
    analysisSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    
    // Update overall score
    const overallScore = data.score?.overall || 0;
    document.getElementById('overallScore').textContent = overallScore;
    
    // Animate score ring
    const scoreRing = document.getElementById('scoreRing');
    if (scoreRing) {
        const circumference = 2 * Math.PI * 90; // radius = 90
        const offset = circumference - (overallScore / 100) * circumference;
        scoreRing.style.strokeDashoffset = offset;
    }
    
    // Update score breakdown
    const breakdown = data.score?.breakdown || {};
    updateProgressBar('structureScore', 'structureValue', breakdown.structure || 0, 25);
    updateProgressBar('keywordsScore', 'keywordsValue', breakdown.keywords || 0, 30);
    updateProgressBar('formattingScore', 'formattingValue', breakdown.formatting || 0, 25);
    updateProgressBar('skillsScore', 'skillsValue', breakdown.skills || 0, 20);
    
    // Update metrics
    document.getElementById('wordCount').textContent = data.metrics?.word_count || 0;
    document.getElementById('skillsCount').textContent = data.metrics?.skills_found || 0;
    document.getElementById('actionVerbs').textContent = data.keywords?.action_verbs_count || 0;
    document.getElementById('quantifiable').textContent = data.keywords?.quantifiable_achievements || 0;
    
    // Display skills
    displaySkills(data.skills || []);
    
    // Display suggestions
    displaySuggestions(data.suggestions || []);
}

// Update progress bar
function updateProgressBar(barId, valueId, value, max) {
    const percentage = (value / max) * 100;
    const progressBar = document.getElementById(barId);
    const valueElement = document.getElementById(valueId);
    
    if (progressBar) {
        progressBar.style.width = `${percentage}%`;
    }
    
    if (valueElement) {
        valueElement.textContent = `${Math.round(value)}/${max}`;
    }
}

// Display skills
function displaySkills(skills) {
    const skillsList = document.getElementById('skillsList');
    skillsList.innerHTML = '';
    
    if (skills.length === 0) {
        skillsList.innerHTML = '<p style="color: var(--text-secondary);">No skills detected. Try adding more technical keywords to your resume.</p>';
        return;
    }
    
    skills.forEach(skill => {
        const skillTag = document.createElement('span');
        skillTag.className = 'skill-tag';
        skillTag.textContent = skill;
        skillsList.appendChild(skillTag);
    });
}

// Display suggestions
function displaySuggestions(suggestions) {
    const suggestionsList = document.getElementById('suggestionsList');
    suggestionsList.innerHTML = '';
    
    if (suggestions.length === 0) {
        suggestionsList.innerHTML = '<p style="color: var(--success-color); font-weight: 600;">🎉 Great job! Your resume looks excellent!</p>';
        return;
    }
    
    // Sort by priority
    const priorityOrder = { 'high': 0, 'medium': 1, 'low': 2 };
    suggestions.sort((a, b) => {
        return priorityOrder[a.priority] - priorityOrder[b.priority];
    });
    
    suggestions.forEach(suggestion => {
        const suggestionItem = document.createElement('div');
        suggestionItem.className = `suggestion-item priority-${suggestion.priority}`;
        
        suggestionItem.innerHTML = `
            <div class="suggestion-header">
                <span class="priority-badge ${suggestion.priority}">${suggestion.priority}</span>
                <span class="suggestion-category">${suggestion.category}</span>
            </div>
            <div class="suggestion-text">${suggestion.suggestion}</div>
            <div class="suggestion-reason">${suggestion.reason}</div>
        `;
        
        suggestionsList.appendChild(suggestionItem);
    });
}

// Display job matches
function displayJobMatches(matches) {
    jobMatchesSection.style.display = 'block';
    jobMatchesSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    
    const jobMatchesList = document.getElementById('jobMatchesList');
    jobMatchesList.innerHTML = '';
    
    if (!matches || matches.length === 0) {
        jobMatchesList.innerHTML = '<p style="color: var(--text-secondary); text-align: center; padding: 2rem;">No job matches found. Try adding more skills and experience to your resume.</p>';
        return;
    }
    
    matches.forEach(job => {
        const jobCard = document.createElement('div');
        jobCard.className = 'job-card';
        
        // Get all job skills
        const allSkills = job.skills || [];
        const matchedSkills = new Set(job.matched_skills || []);
        
        jobCard.innerHTML = `
            <div class="job-header">
                <div class="job-title-company">
                    <div class="job-title">${escapeHtml(job.title)}</div>
                    <div class="job-company">${escapeHtml(job.company)}</div>
                    <div class="job-meta">
                        <span>📍 ${escapeHtml(job.location || 'Not specified')}</span>
                        <span>💼 ${escapeHtml(job.type || 'Full-time')}</span>
                    </div>
                </div>
                <div class="match-score">
                    <div class="match-score-value">${job.match_score}%</div>
                    <div class="match-score-label">Match Score</div>
                </div>
            </div>
            
            <div class="job-description">
                ${escapeHtml(job.description || 'No description available.')}
            </div>
            
            ${job.requirements ? `
                <div class="job-requirements">
                    <h4>Requirements:</h4>
                    <p>${escapeHtml(job.requirements)}</p>
                </div>
            ` : ''}
            
            ${allSkills.length > 0 ? `
                <div class="job-requirements">
                    <h4>Skills:</h4>
                    <div class="job-skills">
                        ${allSkills.map(skill => {
                            const isMatched = matchedSkills.has(skill.toLowerCase()) || 
                                            matchedSkills.has(skill) ||
                                            Array.from(matchedSkills).some(ms => 
                                                skill.toLowerCase().includes(ms) || 
                                                ms.includes(skill.toLowerCase())
                                            );
                            return `<span class="job-skill ${isMatched ? 'matched' : ''}">${escapeHtml(skill)}</span>`;
                        }).join('')}
                    </div>
                </div>
            ` : ''}
            
            ${matchedSkills.size > 0 ? `
                <div class="matched-skills">
                    <h4>🎯 Matched Skills:</h4>
                    <div class="job-skills">
                        ${Array.from(matchedSkills).slice(0, 10).map(skill => 
                            `<span class="job-skill matched">${escapeHtml(skill)}</span>`
                        ).join('')}
                    </div>
                </div>
            ` : ''}
            
            <div class="job-actions">
                <a href="${job.apply_url || '#'}" class="btn-apply" target="_blank" rel="noopener noreferrer">
                    Apply Now →
                </a>
            </div>
        `;
        
        jobMatchesList.appendChild(jobCard);
    });
}

// Utility functions
function setButtonLoading(button, isLoading) {
    const btnText = button.querySelector('.btn-text');
    const btnLoader = button.querySelector('.btn-loader');
    
    if (isLoading) {
        btnText.style.display = 'none';
        btnLoader.style.display = 'inline';
        button.disabled = true;
    } else {
        btnText.style.display = 'inline';
        btnLoader.style.display = 'none';
        button.disabled = false;
    }
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Read a TXT file as text
function readFileText(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(reader.error || new Error('Failed to read file'));
        reader.readAsText(file);
    });
}

// Offline analysis (client-side)
function analyzeLocally(text) {
    const normalized = normalizeText(text || '');
    const wordCount = normalized.split(/\s+/).filter(Boolean).length;
    const skills = extractSkills(normalized);
    const structure = analyzeStructure(normalized);
    const keywords = analyzeKeywords(normalized);
    const formatting = analyzeFormatting(normalized);
    const score = calculateScore(structure, keywords, formatting, skills.length);
    return {
        metrics: { word_count: wordCount, char_count: normalized.length, skills_found: skills.length },
        skills,
        structure,
        keywords,
        formatting,
        suggestions: generateSuggestions(normalized, skills, structure, keywords, formatting),
        score
    };
}

function normalizeText(text) {
    const replacements = { '\ufb01': 'fi', '\ufb02': 'fl', '\u2022': '-', '\u2023': '-', '\u25E6': '-', '\u2043': '-', '\u2219': '-' };
    let t = text;
    Object.entries(replacements).forEach(([k,v]) => { t = t.split(k).join(v); });
    return t.split('\n').map(s => s.trim()).filter(Boolean).join('\n');
}

function extractSkills(text) {
    const patterns = [
        /(python|java|javascript|typescript|react|react\.js|next\.js|vue|vue\.js|angular|svelte|node|node\.js|express|django|flask|fastapi|spring|spring boot|\.net|dotnet|asp\.net)/ig,
        /(sql|mysql|postgres|postgresql|sqlite|mariadb|mssql|sql server|mongodb|redis|dynamodb|elasticsearch|snowflake|bigquery|redshift)/ig,
        /(aws|azure|gcp|google cloud|docker|kubernetes|k8s|terraform|github actions|gitlab ci|jenkins|circleci)/ig,
        /(machine learning|deep learning|nlp|mlops|mloPs|data science|computer vision)/ig,
        /(html|css|scss|sass|less|bootstrap|tailwind|mui|material ui|chakra ui)/ig,
        /(pandas|numpy|scikit-learn|sklearn|pytorch|tensorflow|keras|xgboost|lightgbm|opencv|spacy)/ig
    ];
    const found = new Set();
    const lower = text.toLowerCase();
    patterns.forEach(p => {
        const m = lower.match(p) || [];
        m.forEach(x => found.add(String(x).toLowerCase().trim()));
    });
    const map = { 'react.js':'react', 'next.js':'next.js', 'node.js':'node.js', 'spring boot':'spring', 'sql server':'mssql', 'google cloud':'gcp', 'material ui':'mui' };
    return Array.from(found).map(s => map[s] || s).sort();
}

function analyzeStructure(text) {
    const lower = text.toLowerCase();
    const sections = ['experience','education','skills','projects','summary','objective'];
    const found = [];
    sections.forEach(sec => {
        if (new RegExp(`(^|\n)\s*${sec}(\n|\s*:|\s*$)`, 'i').test(lower)) found.push(sec);
    });
    const bulletPoints = (text.match(/^[\s]*[•\-\*\+]\s+/gm) || []).length;
    const datesFound = (lower.match(/\b(20\d{2}|jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\b/g) || []).length;
    return { sections_found: found, sections_missing: sections.filter(s => !found.includes(s)), bullet_points: bulletPoints, dates_found: datesFound, has_structure: found.length >= 3 };
}

function analyzeKeywords(text) {
    const lower = text.toLowerCase();
    const verbs = ['developed','implemented','designed','created','managed','led','improved','optimized','achieved','delivered','built','launched','collaborated','coordinated','executed','established','generated','increased','reduced','transformed','innovated','streamlined'];
    const actionVerbsFound = verbs.filter(v => new RegExp(`\\b${v}\\w*\\b`).test(lower));
    const quantifiablePatterns = [/\d+%/g, /\$\d+/g, /\d+\s*(million|thousand|k|m)\b/gi, /\d+\s*(users|customers|projects|team members)/gi, /(increased|decreased|reduced|improved).*?\d+/gi];
    const quantifiable = quantifiablePatterns.reduce((acc, rx) => acc + ((lower.match(rx) || []).length), 0);
    const weak = ['responsible for','helped','assisted','tried','attempted'];
    const weakFound = weak.filter(w => lower.includes(w));
    return { action_verbs_count: actionVerbsFound.length, action_verbs_found: actionVerbsFound, quantifiable_achievements: quantifiable, weak_words_found: weakFound, keyword_density: actionVerbsFound.length / Math.max(text.split(/\s+/).length,1) * 100 };
}

function analyzeFormatting(text) {
    const lines = text.split('\n').map(s=>s.trim()).filter(Boolean);
    const hasEmail = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/.test(text);
    const hasPhone = /\b\d{3}[-.]?\d{3}[-.]?\d{4}\b|\(\d{3}\)\s?\d{3}[-.]?\d{4}\b/.test(text);
    const hasLinks = /https?:\/\/[^\s]+|www\.[^\s]+/i.test(text);
    const longLines = lines.filter(l => l.length > 100).length;
    const issues = [];
    if (!hasEmail) issues.push('Missing email address');
    if (!hasPhone) issues.push('Missing phone number');
    if (longLines > lines.length * 0.3) issues.push('Many lines exceed recommended length (100 characters)');
    return { has_email: hasEmail, has_phone: hasPhone, has_links: hasLinks, formatting_issues: issues, readability_score: Math.max(0, 100 - issues.length * 20) };
}

function calculateScore(structure, keywords, formatting, skillsCount) {
    let score = 0;
    if (structure.has_structure) score += 15;
    score += Math.min(10, Math.floor(structure.bullet_points / 2));
    score += Math.min(15, keywords.action_verbs_count * 2);
    score += Math.min(10, keywords.quantifiable_achievements * 2);
    score += Math.max(0, 5 - (keywords.weak_words_found || []).length);
    score += formatting.readability_score * 0.25;
    score += Math.min(20, (skillsCount || 0) * 2);
    return { overall: Math.round(score), max_score: 100, breakdown: { structure: Math.min(25, score), keywords: Math.min(30, score), formatting: Math.min(25, score), skills: Math.min(20, score) } };
}

function generateSuggestions(text, skills, structure, keywords, formatting) {
    const suggestions = [];
    if (!structure.has_structure) suggestions.push({ category: 'Structure', priority: 'high', suggestion: 'Add clear section headers (Experience, Education, Skills, etc.)', reason: `Missing sections: ${structure.sections_missing.slice(0,3).join(', ')}` });
    if (structure.bullet_points < 5) suggestions.push({ category: 'Formatting', priority: 'medium', suggestion: 'Use bullet points to make achievements more scannable', reason: `Only found ${structure.bullet_points} bullet points. Aim for 10-20.` });
    if (keywords.action_verbs_count < 5) suggestions.push({ category: 'Keywords', priority: 'high', suggestion: 'Use more action verbs to describe your achievements', reason: 'Add strong verbs like developed, implemented, designed, optimized, launched' });
    if (keywords.quantifiable_achievements < 2) suggestions.push({ category: 'Impact', priority: 'high', suggestion: 'Add quantifiable achievements with numbers and percentages', reason: 'Numbers make your impact more concrete and memorable' });
    if ((keywords.weak_words_found || []).length) suggestions.push({ category: 'Language', priority: 'medium', suggestion: 'Replace weak phrases with stronger action verbs', reason: `Found weak phrases: ${keywords.weak_words_found.join(', ')}` });
    if ((skills || []).length < 5) suggestions.push({ category: 'Skills', priority: 'medium', suggestion: 'List more specific technical skills relevant to your target roles', reason: `Found ${skills.length} skills. Aim for 10-20.` });
    const wc = text.split(/\s+/).filter(Boolean).length;
    if (wc < 300) suggestions.push({ category: 'Content', priority: 'medium', suggestion: 'Add more details about your experience', reason: `Resume is ${wc} words. Most resumes are 400-800 words.` });
    if (wc > 1000) suggestions.push({ category: 'Content', priority: 'low', suggestion: 'Consider condensing to highlight the most relevant experience', reason: `Resume is ${wc} words. Keep it concise and focused.` });
    return suggestions;
}

// Theme Toggle Functionality
function initTheme() {
    const themeToggle = document.getElementById('themeToggle');
    const currentTheme = localStorage.getItem('theme') || 'light';
    
    // Set initial theme
    document.documentElement.setAttribute('data-theme', currentTheme);
    updateThemeIcon(currentTheme);
    
    // Toggle theme on button click
    themeToggle.addEventListener('click', () => {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
        updateThemeIcon(newTheme);
    });
}

function updateThemeIcon(theme) {
    const themeIcon = document.querySelector('.theme-icon');
    if (themeIcon) {
        themeIcon.textContent = theme === 'dark' ? '☀️' : '🌙';
    }
    // Keep gradients/blue accents identical across themes; no SVG color swapping here.
}

// Check API health on load
window.addEventListener('load', async () => {
    // Initialize theme
    initTheme();

    try {
        const response = await fetch(`${API_BASE_URL}/health`);
        const data = await response.json();
        if (!data.nlp_loaded) {
            console.warn('NLP model not loaded. Some features may not work correctly.');
        }
    } catch (error) {
        console.warn(`Could not connect to backend API at ${API_BASE_URL}. Make sure the server is running.`);
    }
});
async function connectLinkedIn() {
  try {
    window.location.href = `${API_BASE_URL}/linkedin/auth`;
  } catch (error) {
    console.error('Failed to connect LinkedIn API:', error);
  }
}

