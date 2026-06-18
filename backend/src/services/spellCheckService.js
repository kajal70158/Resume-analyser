import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';

dotenv.config();

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

// Typo dictionary for rules-based backup
const COMMON_TYPOS = {
  'recieve': 'receive',
  'seperate': 'separate',
  'definately': 'definitely',
  'goverment': 'government',
  'calender': 'calendar',
  'liason': 'liaison',
  'sucessful': 'successful',
  'enviroment': 'environment',
  'untill': 'until',
  'committment': 'commitment',
  'experiance': 'experience',
  'responsibilty': 'responsibility',
  'develope': 'develop',
  'developement': 'development',
  'mangement': 'management',
  'softare': 'software',
  'progam': 'program',
  'technolgy': 'technology'
};

// Grammar cliches & passive phrases
const GRAMMAR_RULES = [
  {
    pattern: /was responsible for/gi,
    replacement: 'managed, led, or executed',
    type: 'phrasing',
    message: 'Passive structure. Replace "was responsible for" with direct, strong active verbs.'
  },
  {
    pattern: /in order to/gi,
    replacement: 'to',
    type: 'wordiness',
    message: 'Wordy phrasing. "In order to" can always be simplified to just "to".'
  },
  {
    pattern: /utilize/gi,
    replacement: 'use',
    type: 'wordiness',
    message: 'Cliché vocabulary. "Utilize" sounds overly formal. Prefer the simpler word "use".'
  },
  {
    pattern: /\bvery\b\s+(\w+)/gi,
    replacement: 'a stronger adjective',
    type: 'style',
    message: 'Weak intensifier. Avoid using "very" with adjectives; instead, use a single stronger word.'
  },
  {
    pattern: /assisted with/gi,
    replacement: 'facilitated, supported, or contributed to',
    type: 'style',
    message: 'Weak action description. Use more specific action verbs to describe your role.'
  }
];

const fallbackSpellCheck = (text) => {
  const issues = [];
  const cleanText = text.toLowerCase();
  
  // 1. Scan for typos
  Object.entries(COMMON_TYPOS).forEach(([typo, correction]) => {
    const regex = new RegExp(`\\b${typo}\\b`, 'gi');
    if (regex.test(text)) {
      issues.push({
        type: 'spelling',
        error: typo,
        suggestion: correction,
        context: `Check the spelling of "${typo}".`,
        severity: 'critical'
      });
    }
  });

  // 2. Scan for passive grammar rules
  GRAMMAR_RULES.forEach(({ pattern, replacement, type, message }) => {
    const matches = text.match(pattern);
    if (matches) {
      issues.push({
        type,
        error: matches[0],
        suggestion: replacement,
        context: message,
        severity: 'warning'
      });
    }
  });

  // If no issues found, add a baseline suggestion
  if (issues.length === 0) {
    issues.push({
      type: 'style',
      error: 'Passive Tone Check',
      suggestion: 'Incorporate active metrics',
      context: 'All words appear spelled correctly and text flows actively. Consider quantifying more bullet points.',
      severity: 'info'
    });
  }

  return issues;
};

export const auditTextSpelling = async (text) => {
  if (!text || text.trim().length === 0) {
    throw new Error('No text supplied for spelling audit');
  }

  if (!GEMINI_API_KEY) {
    console.log('🤖 Running local rules-based spell & grammar check.');
    return fallbackSpellCheck(text);
  }

  try {
    console.log('✨ Sending text to Gemini for spelling & grammar check...');
    const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({
      model: 'gemini-1.5-flash',
      generationConfig: { responseMimeType: 'application/json' }
    });

    const prompt = `
You are an expert copywriter and resume editor.
Analyze the following resume text for spelling, typo, grammar, and wordiness issues.
You must return your findings as a valid JSON array of objects.

JSON SCHEMA:
[
  {
    "type": "spelling" | "grammar" | "wordiness" | "style",
    "error": "string (the exact misspelled word or bad phrase detected)",
    "suggestion": "string (the suggested correction)",
    "context": "string (1 brief sentence explaining why or providing context)",
    "severity": "critical" | "warning" | "info"
  },
  ...
]

RESUME TEXT:
"""
${text}
"""
`;

    const result = await model.generateContent(prompt);
    const responseText = result.response.text();
    return JSON.parse(responseText);
  } catch (error) {
    console.error('❌ Gemini spelling check failed, running local fallback.', error.message);
    return fallbackSpellCheck(text);
  }
};
