import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';

dotenv.config();

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

// Dictionary of skills for the fallback rules-based engine
const SKILLS_DICTIONARY = {
  technical: [
    'javascript', 'python', 'java', 'c++', 'c#', 'ruby', 'php', 'swift', 'go', 'rust', 'typescript',
    'react', 'angular', 'vue', 'svelte', 'node', 'express', 'django', 'flask', 'spring', 'laravel',
    'mongodb', 'postgresql', 'mysql', 'sqlite', 'redis', 'firebase', 'graphql', 'rest api',
    'html', 'css', 'sass', 'tailwind', 'bootstrap', 'webpack', 'vite', 'next.js', 'nuxt.js',
    'aws', 'azure', 'gcp', 'docker', 'kubernetes', 'jenkins', 'git', 'github', 'gitlab', 'ci/cd',
    'machine learning', 'deep learning', 'data science', 'pandas', 'numpy', 'scikit-learn', 'tensorflow',
    'pytorch', 'sql', 'nosql', 'typescript', 'testing', 'jest', 'cypress', 'selenium'
  ],
  tools: [
    'vs code', 'visual studio', 'git', 'github', 'postman', 'docker', 'figma', 'jira', 'trello',
    'slack', 'confluence', 'npm', 'yarn', 'pnpm', 'linux', 'unix', 'bash', 'terminal', 'cmd',
    'photoshop', 'illustrator', 'xd', 'canva', 'zoom', 'excel', 'word', 'powerpoint'
  ],
  soft: [
    'communication', 'leadership', 'teamwork', 'problem solving', 'collaboration', 'adaptability',
    'time management', 'critical thinking', 'creativity', 'conflict resolution', 'work ethic',
    'emotional intelligence', 'mentoring', 'coaching', 'agile', 'scrum', 'project management',
    'public speaking', 'negotiation', 'decision making', 'active listening', 'empathy'
  ]
};

// Common action verbs for resume parsing
const ACTION_VERBS = [
  'developed', 'built', 'created', 'designed', 'implemented', 'optimized', 'led', 'managed',
  'achieved', 'improved', 'increased', 'decreased', 'reduced', 'saved', 'spearheaded', 'automated',
  'formulated', 'established', 'coordinated', 'mentored', 'analyzed', 'engineered', 'launched',
  'directed', 'supervised', 'administered', 'monitored', 'expanded', 'generated', 'transformed'
];

/**
 * Parses and analyzes the resume text using rule-based heuristics (offline fallback)
 */
const fallbackAnalysis = (text) => {
  const cleanText = text.toLowerCase();
  
  // 1. Identify present skills
  const skills = {
    technical: [],
    soft: [],
    tools: []
  };

  const escapeRegExp = (string) => {
    return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  };

  Object.keys(SKILLS_DICTIONARY).forEach(category => {
    SKILLS_DICTIONARY[category].forEach(skill => {
      // If the skill ends in a word character, require word boundary. Otherwise, only at start.
      const escapedSkill = escapeRegExp(skill);
      const regexStr = skill.match(/\w$/) ? `\\b${escapedSkill}\\b` : `\\b${escapedSkill}`;
      const regex = new RegExp(regexStr, 'i');
      
      if (regex.test(cleanText)) {
        skills[category].push(skill.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' '));
      }
    });
  });

  // 2. Identify sections
  const sections = {
    experience: /experience|work history|employment/i.test(cleanText),
    education: /education|academic|university|college/i.test(cleanText),
    skills: /skills|abilities|competencies/i.test(cleanText),
    projects: /projects|portfolio|personal work/i.test(cleanText),
    summary: /summary|objective|profile/i.test(cleanText),
    contact: /contact|email|phone|address|linkedin/i.test(cleanText)
  };

  // 3. Count Action Verbs
  let verbCount = 0;
  const detectedVerbs = [];
  ACTION_VERBS.forEach(verb => {
    const regex = new RegExp(`\\b${verb}\\b`, 'gi');
    const matches = cleanText.match(regex);
    if (matches) {
      verbCount += matches.length;
      detectedVerbs.push(verb);
    }
  });

  // 4. Calculate Scores
  // Skills Score: based on how many skills are detected (max 100)
  const totalSkillsCount = skills.technical.length + skills.tools.length + skills.soft.length;
  const skillsScore = Math.min(45 + totalSkillsCount * 4, 98);

  // Formatting Score: based on sections present and character count
  let sectionsFound = Object.values(sections).filter(Boolean).length;
  const formattingScore = Math.min(40 + (sectionsFound * 8) + (text.length > 1500 && text.length < 5000 ? 12 : 2), 95);

  // Language/Impact Score: based on Action Verbs count
  const languageScore = Math.min(50 + (verbCount * 3), 96);

  // Overall ATS Score
  const score = Math.round((skillsScore + formattingScore + languageScore) / 3);

  // 5. Generate Strengths, Improvements, Critical Fixes
  const strengths = [];
  const improvements = [];
  const criticalFixes = [];

  // Strengths
  if (skills.technical.length > 5) strengths.push('Strong technical skill set represented with relevant keywords.');
  if (verbCount > 8) strengths.push('Active and impactful language is used throughout to describe accomplishments.');
  if (sections.experience && sections.education) strengths.push('Clear educational and professional timelines are present.');
  if (text.length > 2000 && text.length < 4500) strengths.push('Resume length is optimal (not too short, not overly verbose).');
  if (strengths.length === 0) strengths.push('Clear baseline sections are identified.');

  // Critical Fixes
  if (!sections.contact) criticalFixes.push('Add a clear contact details section (Email, Phone, LinkedIn).');
  const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;
  if (!emailRegex.test(text)) criticalFixes.push('Missing contact email address. Make sure to display your professional email.');
  if (!sections.experience) criticalFixes.push('No professional Experience section detected. Add your work history.');
  if (!sections.skills) criticalFixes.push('Create a dedicated "Skills" section for easier ATS indexing.');

  // Improvements
  if (verbCount < 5) improvements.push('Increase the usage of strong action verbs (e.g., Developed, Managed, Automated) to start bullet points.');
  if (skills.soft.length === 0) improvements.push('Incorporate relevant interpersonal/soft skills like communication, leadership, or collaboration.');
  if (!sections.projects) improvements.push('Add a Projects section to highlight practical applications of your technical skills.');
  if (text.length < 1000) improvements.push('The resume content is quite sparse. Expand on your responsibilities and achievements.');
  if (text.length > 6000) improvements.push('The resume is very long. Consolidate bullet points to keep it under 2 pages (recommended).');
  if (improvements.length === 0) improvements.push('Quantify achievements using specific metrics and numbers where possible (e.g., "Increased sales by 15%").');

  // Summary
  let summary = `Your resume scored ${score}/100. `;
  if (score >= 80) {
    summary += 'This is an excellent resume! It has strong keyword coverage, standard layout formatting, and uses impactful language. Minor adjustments can help you customize it for specific target roles.';
  } else if (score >= 60) {
    summary += 'This is a solid resume, but there is room for improvement. Focus on highlighting more technical skills, utilizing active verbs, and ensuring all contact details are visible to recruiter bots.';
  } else {
    summary += 'Your resume needs work to pass ATS scanners. Please address the critical items, particularly including core sections like work history and technical skills, and use stronger language to describe your past roles.';
  }

  return {
    score,
    metrics: {
      formatting: Math.round(formattingScore),
      language: Math.round(languageScore),
      skills: Math.round(skillsScore),
      jdMatch: 0
    },
    analysis: {
      summary,
      strengths,
      improvements,
      criticalFixes
    },
    skills,
    jdKeywordsMatch: {
      matched: [],
      missing: [],
      density: 0
    }
  };
};

/**
 * Runs rule-based matching against a job description (offline fallback)
 */
const fallbackJdMatch = (resumeText, jdText) => {
  const resumeWords = resumeText.toLowerCase().match(/\b[a-z]{3,15}\b/g) || [];
  const jdWords = jdText.toLowerCase().match(/\b[a-z]{3,15}\b/g) || [];

  // Filter stop words to get meaningful keywords
  const stopWords = new Set([
    'and', 'the', 'for', 'with', 'you', 'that', 'this', 'are', 'our', 'will', 'your', 'from',
    'have', 'has', 'had', 'been', 'was', 'were', 'but', 'not', 'can', 'should', 'would', 'could',
    'about', 'their', 'them', 'they', 'who', 'whom', 'which', 'what', 'how', 'why', 'where', 'when'
  ]);

  // Extract keywords from JD that appear multiple times or are technical
  const jdKeywordsCount = {};
  jdWords.forEach(word => {
    if (!stopWords.has(word)) {
      jdKeywordsCount[word] = (jdKeywordsCount[word] || 0) + 1;
    }
  });

  // Sort and select top keywords from JD
  const sortedJdKeywords = Object.entries(jdKeywordsCount)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 30) // Take top 30 keywords
    .map(entry => entry[0]);

  // Identify matches and misses
  const resumeWordSet = new Set(resumeWords);
  const matched = [];
  const missing = [];

  sortedJdKeywords.forEach(keyword => {
    if (resumeWordSet.has(keyword)) {
      matched.push(keyword.charAt(0).toUpperCase() + keyword.slice(1));
    } else {
      missing.push(keyword.charAt(0).toUpperCase() + keyword.slice(1));
    }
  });

  // Density calculation: percentage of JD words found in resume
  const matchRate = sortedJdKeywords.length > 0 
    ? (matched.length / sortedJdKeywords.length) 
    : 0;

  const jdMatchScore = Math.round(matchRate * 100);

  // Density calculation: how many times JD keywords appear in resume total relative to resume length
  let matchOccurrences = 0;
  sortedJdKeywords.forEach(keyword => {
    const regex = new RegExp(`\\b${keyword}\\b`, 'gi');
    const matches = resumeText.match(regex);
    if (matches) {
      matchOccurrences += matches.length;
    }
  });
  
  const density = parseFloat(((matchOccurrences / resumeWords.length) * 100).toFixed(1)) || 0;

  // Custom-tailored recommendations
  const jdImprovements = [];
  if (missing.length > 0) {
    jdImprovements.push(`Incorporate missing job description keywords: ${missing.slice(0, 5).join(', ')}.`);
  }
  if (jdMatchScore < 50) {
    jdImprovements.push('Tailor your project descriptions and professional summaries to align more closely with the responsibilities outlined.');
  }
  if (density < 1.0) {
    jdImprovements.push('Increase density of target keywords by describing experience directly relevant to the core technical competencies.');
  }
  if (jdImprovements.length === 0) {
    jdImprovements.push('Great match! Consider tailoring minor wordings to match specific phrases in the job requirements.');
  }

  return {
    jdMatch: jdMatchScore,
    jdKeywordsMatch: {
      matched,
      missing,
      density
    },
    jdImprovements
  };
};

/**
 * Main AI Analysis orchestrator
 */
export const analyzeResumeText = async (resumeText, jobDescription = '') => {
  if (!resumeText || resumeText.trim().length === 0) {
    throw new Error('Resume text is empty');
  }

  // If there is NO Gemini API Key, use local fallback
  if (!GEMINI_API_KEY) {
    console.log('🤖 Running local rules-based engine fallback (No GEMINI_API_KEY).');
    const analysisResult = fallbackAnalysis(resumeText);
    
    if (jobDescription && jobDescription.trim().length > 0) {
      const matchResult = fallbackJdMatch(resumeText, jobDescription);
      analysisResult.metrics.jdMatch = matchResult.jdMatch;
      analysisResult.jdKeywordsMatch = matchResult.jdKeywordsMatch;
      analysisResult.analysis.improvements = [
        ...analysisResult.analysis.improvements,
        ...matchResult.jdImprovements
      ];
    }
    
    return analysisResult;
  }

  // If Gemini API Key exists, call Gemini 1.5 Flash
  try {
    console.log('✨ Sending text to Gemini 1.5 Flash API for evaluation...');
    const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({
      model: 'gemini-1.5-flash',
      generationConfig: { responseMimeType: 'application/json' }
    });

    let prompt = `
You are an expert recruiter and Applicant Tracking System (ATS) optimization bot.
Analyze the following resume text and perform a thorough evaluation.
You must return the response as a valid JSON object matching the schema below.

JSON SCHEMA:
{
  "score": number (overall ATS score from 0 to 100),
  "metrics": {
    "formatting": number (formatting/structure score 0-100),
    "language": number (impact/language score 0-100),
    "skills": number (skills match score 0-100)
  },
  "analysis": {
    "summary": "string (2-3 sentences of overall assessment)",
    "strengths": ["string", "string", ... (2-4 key strengths)],
    "improvements": ["string", "string", ... (2-4 actionable improvements)],
    "criticalFixes": ["string", "string", ... (urgent formatting or content fixes to make it ATS compliant)]
  },
  "skills": {
    "technical": ["string", ... (list of technical skills like JavaScript, Python, etc.)],
    "soft": ["string", ... (list of soft skills like leadership, agile, etc.)],
    "tools": ["string", ... (list of tools/platforms like Git, AWS, Figma, Excel)]
  }
}

RESUME TEXT:
"""
${resumeText}
"""
`;

    if (jobDescription && jobDescription.trim().length > 0) {
      prompt += `
Additionally, compare this resume against the following Job Description (JD).
Evaluate the match percentage, extract matched keywords, missing keywords from the JD that are important but missing in the resume, and provide custom-tailored suggestions for aligning the resume.
Your JSON return MUST ALSO include these exact fields at the root of the JSON object:
- "jdMatch": number (0-100 match percentage against this JD)
- "jdKeywordsMatch": {
    "matched": ["string", ... (keywords found in both resume and JD)],
    "missing": ["string", ... (keywords found in JD but missing in the resume)],
    "density": number (percentage of keyword frequency, e.g. 1.8)
  }
Inject customized recommendations to match the JD directly into the "improvements" array in your analysis section.

JOB DESCRIPTION:
"""
${jobDescription}
"""
`;
    }

    const result = await model.generateContent(prompt);
    const responseText = result.response.text();
    const parsedResult = JSON.parse(responseText);

    // Set defaults if any fields are missing in Gemini's response
    const finalResult = {
      score: parsedResult.score || 70,
      metrics: {
        formatting: parsedResult.metrics?.formatting || 70,
        language: parsedResult.metrics?.language || 70,
        skills: parsedResult.metrics?.skills || 70,
        jdMatch: parsedResult.jdMatch || 0
      },
      analysis: {
        summary: parsedResult.analysis?.summary || 'Resume analyzed successfully.',
        strengths: parsedResult.analysis?.strengths || [],
        improvements: parsedResult.analysis?.improvements || [],
        criticalFixes: parsedResult.analysis?.criticalFixes || []
      },
      skills: {
        technical: parsedResult.skills?.technical || [],
        soft: parsedResult.skills?.soft || [],
        tools: parsedResult.skills?.tools || []
      },
      jdKeywordsMatch: parsedResult.jdKeywordsMatch || {
        matched: [],
        missing: [],
        density: 0
      }
    };

    return finalResult;
  } catch (error) {
    console.error('❌ Error calling Gemini API. Falling back to local analyzer.', error);
    // If Gemini fails, fall back to rule-based engine
    const analysisResult = fallbackAnalysis(resumeText);
    
    if (jobDescription && jobDescription.trim().length > 0) {
      const matchResult = fallbackJdMatch(resumeText, jobDescription);
      analysisResult.metrics.jdMatch = matchResult.jdMatch;
      analysisResult.jdKeywordsMatch = matchResult.jdKeywordsMatch;
      analysisResult.analysis.improvements = [
        ...analysisResult.analysis.improvements,
        ...matchResult.jdImprovements
      ];
    }
    return analysisResult;
  }
};
