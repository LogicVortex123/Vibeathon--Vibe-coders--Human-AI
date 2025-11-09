import re
from collections import Counter
from typing import Dict, List

class ResumeAnalyzer:
    """Analyzes resume content and provides optimization suggestions"""
    
    # Common resume sections
    SECTIONS = ['experience', 'education', 'skills', 'projects', 'summary', 'objective']
    
    # High-value keywords by category
    ACTION_VERBS = [
        'developed', 'implemented', 'designed', 'created', 'managed', 'led',
        'improved', 'optimized', 'achieved', 'delivered', 'built', 'launched',
        'collaborated', 'coordinated', 'executed', 'established', 'generated',
        'increased', 'reduced', 'transformed', 'innovated', 'streamlined'
    ]
    
    QUANTIFIABLE_WORDS = ['increased', 'decreased', 'reduced', 'improved', 'achieved', 'managed']
    
    def __init__(self, nlp_model):
        self.nlp = nlp_model
    
    def analyze(self, resume_text: str) -> Dict:
        """Perform comprehensive resume analysis"""
        if not resume_text:
            return {'error': 'Empty resume text'}
        
        # Basic metrics
        word_count = len(resume_text.split())
        char_count = len(resume_text)
        
        # Extract skills
        skills = self._extract_skills(resume_text)
        
        # Analyze structure
        structure_analysis = self._analyze_structure(resume_text)
        
        # Keyword analysis
        keyword_analysis = self._analyze_keywords(resume_text)
        
        # Formatting analysis
        formatting_analysis = self._analyze_formatting(resume_text)
        
        # Generate suggestions
        suggestions = self._generate_suggestions(
            resume_text, skills, structure_analysis, 
            keyword_analysis, formatting_analysis
        )
        
        # Calculate overall score
        score = self._calculate_score(
            structure_analysis, keyword_analysis, 
            formatting_analysis, len(skills)
        )
        
        return {
            'metrics': {
                'word_count': word_count,
                'char_count': char_count,
                'skills_found': len(skills)
            },
            'skills': skills,
            'structure': structure_analysis,
            'keywords': keyword_analysis,
            'formatting': formatting_analysis,
            'suggestions': suggestions,
            'score': score
        }
    
    def _extract_skills(self, text: str) -> List[str]:
        """Extract technical skills from resume"""
        skills = []

        # Expanded technical skills patterns
        skill_patterns = [
            r'\b(python|java|javascript|typescript|react|react\.js|next\.js|vue|vue\.js|angular|svelte|node|node\.js|express|nestjs|django|flask|fastapi|spring|spring boot|laravel|rails|.net|dotnet|asp\.net)\b',
            r'\b(sql|mysql|postgres|postgresql|sqlite|mariadb|mssql|sql server|mongodb|redis|dynamodb|elasticsearch|neo4j|cassandra|snowflake|bigquery|redshift)\b',
            r'\b(aws|azure|gcp|google cloud|docker|kubernetes|k8s|terraform|ansible|pulumi|helm|ci/cd|github actions|gitlab ci|jenkins|circleci)\b',
            r'\b(machine learning|deep learning|ml|nlp|natural language processing|computer vision|data science|mloPs|mlops)\b',
            r'\b(agile|scrum|kanban|git|github|gitlab|bitbucket|jira|confluence)\b',
            r'\b(html|css|scss|sass|less|bootstrap|tailwind|chakra ui|mui|material ui|ant design)\b',
            r'\b(rest api|rest|graphql|grpc|microservices|api design|soap)\b',
            r'\b(linux|unix|bash|zsh|powershell|shell scripting|shell)\b',
            r'\b(tensorflow|pytorch|keras|pandas|numpy|scikit-learn|sklearn|xgboost|lightgbm|opencv|spacy)\b',
            r'\b(tableau|power bi|excel|lookerstudio|looker|superset|metabase|data visualization|d3\.js|plotly)\b',
            r'\b(c\+\+|c#|go|golang|rust|scala|swift|kotlin|objective-c|matlab|r language|r\b)\b',
            r'\b(hadoop|spark|airflow|kafka|flink|beam|dbt|databricks|glue)\b'
        ]

        text_lower = text.lower()
        found_skills = set()

        for pattern in skill_patterns:
            matches = re.findall(pattern, text_lower, re.IGNORECASE)
            for m in matches:
                if isinstance(m, tuple):
                    m = m[0]
                found_skills.add(str(m).strip().lower())

        # Use NLP to extract noun phrases that might be skills
        if self.nlp:
            doc = self.nlp(text)
            for chunk in doc.noun_chunks:
                chunk_text = chunk.text.lower().strip()
                if len(chunk_text) > 2 and len(chunk_text) < 30:
                    # Filter out common non-skill words
                    if chunk_text not in ['the', 'a', 'an', 'and', 'or', 'but']:
                        found_skills.add(chunk_text)

        # Normalize some variants
        normalized = set()
        replacements = {
            'react.js': 'react',
            'node.js': 'node.js',
            'next.js': 'next.js',
            'vue.js': 'vue',
            'spring boot': 'spring',
            'sql server': 'mssql',
            'google cloud': 'gcp',
            'material ui': 'mui',
            'r language': 'r',
        }
        for s in found_skills:
            normalized.add(replacements.get(s, s))

        return sorted(list(normalized))
    
    def _analyze_structure(self, text: str) -> Dict:
        """Analyze resume structure and sections"""
        text_lower = text.lower()
        found_sections = []
        
        for section in self.SECTIONS:
            # Look for section headers
            patterns = [
                rf'\b{section}\b',
                rf'{section}:',
                rf'{section}\s*$'
            ]
            for pattern in patterns:
                if re.search(pattern, text_lower, re.IGNORECASE | re.MULTILINE):
                    found_sections.append(section)
                    break
        
        # Check for bullet points
        bullet_points = len(re.findall(r'^[\s]*[•\-\*\+]\s+', text, re.MULTILINE))
        
        # Check for dates (experience/education indicators)
        date_pattern = r'\b(20\d{2}|jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\b'
        dates_found = len(re.findall(date_pattern, text_lower, re.IGNORECASE))
        
        return {
            'sections_found': found_sections,
            'sections_missing': [s for s in self.SECTIONS if s not in found_sections],
            'bullet_points': bullet_points,
            'dates_found': dates_found,
            'has_structure': len(found_sections) >= 3
        }
    
    def _analyze_keywords(self, text: str) -> Dict:
        """Analyze keyword usage and optimization"""
        text_lower = text.lower()
        
        # Count action verbs
        action_verbs_found = []
        for verb in self.ACTION_VERBS:
            if re.search(rf'\b{verb}\w*\b', text_lower):
                action_verbs_found.append(verb)
        
        # Check for quantifiable achievements
        quantifiable_patterns = [
            r'\d+%',
            r'\$\d+',
            r'\d+\s*(million|thousand|k|m)\b',
            r'\d+\s*(users|customers|projects|team members)',
            r'(increased|decreased|reduced|improved).*?\d+'
        ]
        
        quantifiable_achievements = 0
        for pattern in quantifiable_patterns:
            quantifiable_achievements += len(re.findall(pattern, text_lower, re.IGNORECASE))
        
        # Check for weak words
        weak_words = ['responsible for', 'helped', 'assisted', 'tried', 'attempted']
        weak_words_found = [word for word in weak_words if word in text_lower]
        
        return {
            'action_verbs_count': len(action_verbs_found),
            'action_verbs_found': action_verbs_found,
            'quantifiable_achievements': quantifiable_achievements,
            'weak_words_found': weak_words_found,
            'keyword_density': len(action_verbs_found) / max(len(text.split()), 1) * 100
        }
    
    def _analyze_formatting(self, text: str) -> Dict:
        """Analyze formatting and readability"""
        issues = []
        suggestions = []
        
        # Check for consistent formatting
        lines = text.split('\n')
        non_empty_lines = [line.strip() for line in lines if line.strip()]
        
        # Check for email
        email_pattern = r'\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b'
        has_email = bool(re.search(email_pattern, text))
        
        # Check for phone
        phone_pattern = r'\b\d{3}[-.]?\d{3}[-.]?\d{4}\b|\(\d{3}\)\s?\d{3}[-.]?\d{4}\b'
        has_phone = bool(re.search(phone_pattern, text))
        
        # Check for links
        url_pattern = r'https?://[^\s]+|www\.[^\s]+'
        has_links = bool(re.search(url_pattern, text))
        
        # Check line length (very long lines might indicate formatting issues)
        long_lines = sum(1 for line in non_empty_lines if len(line) > 100)
        
        if not has_email:
            issues.append('Missing email address')
        if not has_phone:
            issues.append('Missing phone number')
        if long_lines > len(non_empty_lines) * 0.3:
            issues.append('Many lines exceed recommended length (100 characters)')
        
        return {
            'has_email': has_email,
            'has_phone': has_phone,
            'has_links': has_links,
            'formatting_issues': issues,
            'readability_score': max(0, 100 - len(issues) * 20)
        }
    
    def _generate_suggestions(self, text: str, skills: List[str], 
                            structure: Dict, keywords: Dict, formatting: Dict) -> List[Dict]:
        """Generate actionable suggestions for improvement"""
        suggestions = []
        
        # Structure suggestions
        if not structure['has_structure']:
            suggestions.append({
                'category': 'Structure',
                'priority': 'high',
                'suggestion': 'Add clear section headers (Experience, Education, Skills, etc.)',
                'reason': f"Missing sections: {', '.join(structure['sections_missing'][:3])}"
            })
        
        if structure['bullet_points'] < 5:
            suggestions.append({
                'category': 'Formatting',
                'priority': 'medium',
                'suggestion': 'Use bullet points to make achievements more scannable',
                'reason': f"Only found {structure['bullet_points']} bullet points. Aim for 10-20."
            })
        
        # Keyword suggestions
        if keywords['action_verbs_count'] < 5:
            suggestions.append({
                'category': 'Keywords',
                'priority': 'high',
                'suggestion': 'Use more action verbs to describe your achievements',
                'reason': f"Found only {keywords['action_verbs_count']} action verbs. Try: {', '.join(self.ACTION_VERBS[:5])}"
            })
        
        if keywords['quantifiable_achievements'] < 2:
            suggestions.append({
                'category': 'Impact',
                'priority': 'high',
                'suggestion': 'Add quantifiable achievements with numbers and percentages',
                'reason': 'Numbers make your impact more concrete and memorable'
            })
        
        if keywords['weak_words_found']:
            suggestions.append({
                'category': 'Language',
                'priority': 'medium',
                'suggestion': 'Replace weak phrases with stronger action verbs',
                'reason': f"Found weak phrases: {', '.join(keywords['weak_words_found'])}"
            })
        
        # Skills suggestions
        if len(skills) < 5:
            suggestions.append({
                'category': 'Skills',
                'priority': 'medium',
                'suggestion': 'List more specific technical skills relevant to your target roles',
                'reason': f"Found {len(skills)} skills. Most resumes should have 10-20 relevant skills."
            })
        
        # Formatting suggestions
        if formatting['formatting_issues']:
            for issue in formatting['formatting_issues']:
                suggestions.append({
                    'category': 'Contact Information',
                    'priority': 'high',
                    'suggestion': issue,
                    'reason': 'Contact information is essential for employers'
                })
        
        # Length suggestions
        word_count = len(text.split())
        if word_count < 300:
            suggestions.append({
                'category': 'Content',
                'priority': 'medium',
                'suggestion': 'Expand your resume with more details about your experience',
                'reason': f"Resume is {word_count} words. Most resumes are 400-800 words."
            })
        elif word_count > 1000:
            suggestions.append({
                'category': 'Content',
                'priority': 'low',
                'suggestion': 'Consider condensing your resume to highlight the most relevant experience',
                'reason': f"Resume is {word_count} words. Keep it concise and focused."
            })
        
        return suggestions
    
    def _calculate_score(self, structure: Dict, keywords: Dict, 
                        formatting: Dict, skills_count: int) -> Dict:
        """Calculate overall resume quality score"""
        score = 0
        max_score = 100
        
        # Structure (25 points)
        if structure['has_structure']:
            score += 15
        score += min(10, structure['bullet_points'] // 2)
        
        # Keywords (30 points)
        score += min(15, keywords['action_verbs_count'] * 2)
        score += min(10, keywords['quantifiable_achievements'] * 2)
        score += max(0, 5 - len(keywords['weak_words_found']))
        
        # Formatting (25 points)
        score += formatting['readability_score'] * 0.25
        
        # Skills (20 points)
        score += min(20, skills_count * 2)
        
        return {
            'overall': round(score),
            'max_score': max_score,
            'breakdown': {
                'structure': min(25, score),
                'keywords': min(30, score),
                'formatting': min(25, score),
                'skills': min(20, score)
            }
        }

