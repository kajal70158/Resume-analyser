import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';

dotenv.config();

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

const fallbackCoverLetter = (resumeText, company = 'your company', role = 'target position') => {
  // Simple extraction of candidate name and skills from text for fallback personalization
  // Look at first line for a name
  const lines = resumeText.split('\n').map(l => l.trim()).filter(Boolean);
  const candidateName = lines.length > 0 ? lines[0] : 'Candidate';
  
  // Extract a few tech terms
  const commonTech = ['JavaScript', 'Python', 'React', 'Node.js', 'AWS', 'SQL', 'Git', 'Docker'];
  const detectedTech = [];
  commonTech.forEach(tech => {
    const regex = new RegExp(`\\b${tech.replace('.', '\\.')}\\b`, 'i');
    if (regex.test(resumeText)) {
      detectedTech.push(tech);
    }
  });

  const skillsList = detectedTech.length > 0 ? detectedTech.slice(0, 3).join(', ') : 'software engineering and problem solving';

  const today = new Date().toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  });

  return `
[Your Name / Contact Info]
${today}

Hiring Team
${company}

Subject: Application for ${role} position

Dear Hiring Manager,

I am writing to express my enthusiastic interest in the ${role} position at ${company}. Having reviewed your job posting, I am confident that my professional background and technical skill set make me a strong candidate for this role.

My experience aligns well with the competencies you are seeking. In particular, I have developed deep expertise in ${skillsList}. Throughout my career, I have focused on building robust, scalable solutions, optimizing project workflows, and collaborating in agile environments. I am passionate about applying these skills to solve complex problems and contribute to the technical vision at ${company}.

What excites me most about joining ${company} is your commitment to innovation and engineering excellence. I am eager to bring my work ethic, adaptability, and technical skills to your team.

Thank you for your time and consideration. I welcome the opportunity to discuss my qualifications with you in an interview.

Sincerely,

${candidateName}
`;
};

export const generateCoverLetterText = async (resumeText, company, role) => {
  const targetCompany = company || 'Target Company';
  const targetRole = role || 'Target Role';

  if (!GEMINI_API_KEY) {
    console.log('🤖 Running local template-based cover letter generator.');
    return fallbackCoverLetter(resumeText, targetCompany, targetRole);
  }

  try {
    console.log(`✨ Sending text to Gemini to generate Cover Letter for ${targetRole} at ${targetCompany}...`);
    const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({
      model: 'gemini-1.5-flash'
    });

    const prompt = `
You are an expert career coach.
Write a professional, highly engaging, and tailored cover letter for a candidate applying for the role of "${targetRole}" at the company "${targetCompany}".
Base the letter on their achievements, skills, and background details extracted from the resume text provided below.
The letter should be polite, structured, and under 400 words. Do not include placeholders like "[Insert Date]"; write a real letter ready to send.

RESUME TEXT:
"""
${resumeText}
"""
`;

    const result = await model.generateContent(prompt);
    return result.response.text();
  } catch (error) {
    console.error('❌ Gemini cover letter generation failed. Using local fallback.', error.message);
    return fallbackCoverLetter(resumeText, targetCompany, targetRole);
  }
};
