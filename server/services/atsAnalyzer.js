import pdfParse from 'pdf-parse';
import natural from 'natural';

const { TfIdf, PorterStemmer, WordTokenizer, SentenceTokenizer } = natural;
const wordTokenizer = new WordTokenizer();
const sentenceTokenizer = new SentenceTokenizer();

// ─── Comprehensive Skills Database ──────────────────────────────────────────
const SKILLS_DB = {
  frontend: ['html', 'css', 'javascript', 'typescript', 'react', 'react.js', 'next.js', 'vue', 'vue.js',
    'angular', 'svelte', 'tailwind', 'tailwindcss', 'bootstrap', 'sass', 'scss', 'webpack',
    'vite', 'redux', 'zustand', 'context api', 'responsive design', 'figma', 'ui/ux'],
  backend: ['node', 'node.js', 'express', 'express.js', 'django', 'flask', 'fastapi', 'spring',
    'laravel', 'rails', 'graphql', 'rest api', 'restful', 'websockets', 'microservices',
    'grpc', 'nestjs', 'fastify'],
  databases: ['mongodb', 'mongoose', 'sql', 'mysql', 'postgresql', 'postgres', 'redis', 'sqlite',
    'firebase', 'dynamodb', 'cassandra', 'elasticsearch', 'supabase', 'prisma'],
  devops: ['docker', 'kubernetes', 'aws', 'azure', 'gcp', 'google cloud', 'ci/cd', 'jenkins',
    'github actions', 'terraform', 'ansible', 'linux', 'bash', 'nginx', 'apache'],
  languages: ['python', 'java', 'c', 'c++', 'c#', 'php', 'ruby', 'go', 'golang', 'rust',
    'swift', 'kotlin', 'scala', 'r', 'matlab', 'perl'],
  testing: ['jest', 'mocha', 'cypress', 'selenium', 'playwright', 'junit', 'pytest',
    'unit testing', 'integration testing', 'tdd', 'bdd'],
  tools: ['git', 'github', 'gitlab', 'bitbucket', 'jira', 'confluence', 'postman',
    'vscode', 'intellij', 'xcode', 'android studio'],
  ai_ml: ['machine learning', 'deep learning', 'tensorflow', 'pytorch', 'scikit-learn',
    'nlp', 'computer vision', 'pandas', 'numpy', 'keras', 'openai', 'langchain', 'llm'],
  soft: ['communication', 'problem solving', 'teamwork', 'leadership', 'time management',
    'collaboration', 'critical thinking', 'adaptability', 'agile', 'scrum', 'kanban',
    'project management', 'mentoring', 'code review'],
  architecture: ['system design', 'data structures', 'algorithms', 'design patterns',
    'solid principles', 'clean code', 'microservices', 'event driven', 'serverless', 'cloud native']
};

const ALL_SKILLS = Object.values(SKILLS_DB).flat();

// NLP Stopwords
const STOP_WORDS = new Set([
  'a', 'an', 'the', 'and', 'or', 'but', 'is', 'in', 'it', 'if', 'at', 'by', 'for',
  'we', 'to', 'be', 'as', 'do', 'on', 'of', 'up', 'so', 'no', 'my', 'us', 'am',
  'you', 'he', 'she', 'they', 'are', 'was', 'were', 'been', 'have', 'has', 'had',
  'will', 'can', 'not', 'with', 'from', 'into', 'this', 'that', 'then', 'than',
  'some', 'such', 'more', 'all', 'any', 'may', 'our', 'its', 'about', 'also',
  'required', 'responsibilities', 'qualifications', 'experience', 'years', 'work',
  'working', 'strong', 'excellent', 'good', 'understanding', 'looking', 'ideal',
  'candidate', 'role', 'position', 'team', 'using', 'use', 'used', 'ability',
  'knowledge', 'familiar', 'familiarity', 'proficient', 'proficiency', 'preferred'
]);

// ─── NLP Helpers ─────────────────────────────────────────────────────────────

function cleanAndTokenize(text) {
  if (!text) return [];
  const clean = text.toLowerCase().replace(/[^a-z0-9+#./\s-]/g, ' ');
  return (wordTokenizer.tokenize(clean) || [])
    .filter(w => w.length > 1 && !STOP_WORDS.has(w));
}

function stemTokens(tokens) {
  return tokens.map(w => PorterStemmer.stem(w));
}

function extractSkillsFromText(text) {
  const lower = text.toLowerCase();
  const found = {};
  ALL_SKILLS.forEach(skill => {
    // Escape special regex chars in skill names
    const escaped = skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    if (new RegExp(`\\b${escaped}\\b`, 'i').test(lower)) {
      // Find category
      for (const [cat, skills] of Object.entries(SKILLS_DB)) {
        if (skills.includes(skill)) {
          if (!found[cat]) found[cat] = [];
          if (!found[cat].includes(skill)) found[cat].push(skill);
        }
      }
    }
  });
  return found;
}

function getTfIdfRelevance(resumeText, jdText) {
  const tfidf = new TfIdf();
  tfidf.addDocument(resumeText.toLowerCase());
  tfidf.addDocument(jdText.toLowerCase());
  const jdWords = wordTokenizer.tokenize(jdText.toLowerCase()) || [];
  let total = 0, count = 0;
  jdWords.forEach(word => {
    if (!STOP_WORDS.has(word)) {
      total += tfidf.tfidf(word, 0);
      count++;
    }
  });
  return count > 0 ? total / count : 0;
}

// Compute keyword density match using stemmed NLP tokens
function keywordMatchRatio(resumeStemmed, jdStemmed) {
  const resumeSet = new Set(resumeStemmed);
  const jdUnique = [...new Set(jdStemmed)].filter(t => t.length > 2);
  if (jdUnique.length === 0) return 0;
  const matched = jdUnique.filter(t => resumeSet.has(t)).length;
  return matched / jdUnique.length;
}

// ─── Main ATS Analyzer ───────────────────────────────────────────────────────
export async function analyzeResumeWithNLP(pdfBuffer, jobDescription) {
  let resumeText = '';

  if (Buffer.isBuffer(pdfBuffer)) {
    try {
      const parsed = await pdfParse(pdfBuffer);
      resumeText = parsed.text || '';
    } catch (err) {
      throw new Error('Failed to parse PDF. Make sure the file is a text-based PDF.');
    }
  } else if (typeof pdfBuffer === 'string') {
    resumeText = pdfBuffer;
  }

  if (!resumeText.trim()) throw new Error('Could not extract text from the resume PDF.');
  if (!jobDescription?.trim()) throw new Error('Job description is required for ATS analysis.');

  // ── 1. Extract structured skills by category ──────────────────────────────
  const resumeSkillsByCategory = extractSkillsFromText(resumeText);
  const jdSkillsByCategory = extractSkillsFromText(jobDescription);

  const resumeSkillsFlat = Object.values(resumeSkillsByCategory).flat();
  const jdSkillsFlat = Object.values(jdSkillsByCategory).flat();

  // ── 2. NLP Tokenization + Stemming ────────────────────────────────────────
  const resumeRawTokens = cleanAndTokenize(resumeText);
  const jdRawTokens = cleanAndTokenize(jobDescription);
  const resumeStemmed = stemTokens(resumeRawTokens);
  const jdStemmed = stemTokens(jdRawTokens);
  const resumeStemmedSet = new Set(resumeStemmed);

  // ── 3. TF-IDF Relevance Score ─────────────────────────────────────────────
  const tfidfRaw = getTfIdfRelevance(resumeText, jobDescription);
  const tfidfNorm = Math.min(tfidfRaw / 4, 1); // normalize 0–1

  // ── 4. Keyword Match Ratio ────────────────────────────────────────────────
  const kwRatio = keywordMatchRatio(resumeStemmed, jdStemmed);

  // ── 5. Skill Match Analysis ───────────────────────────────────────────────
  const matchedSkills = [];
  const missingSkills = [];

  jdSkillsFlat.forEach(skill => {
    const stemmedSkill = PorterStemmer.stem(skill);
    const isInResume = resumeSkillsFlat.includes(skill) || resumeStemmedSet.has(stemmedSkill);
    if (isInResume) {
      matchedSkills.push(skill);
    } else {
      missingSkills.push(skill);
    }
  });

  // ── 6. Skill Gap by Category ──────────────────────────────────────────────
  const skillGapByCategory = {};
  for (const [cat, skills] of Object.entries(jdSkillsByCategory)) {
    const missing = skills.filter(s => !resumeSkillsFlat.includes(s));
    if (missing.length > 0) {
      skillGapByCategory[cat] = missing;
    }
  }

  // ── 7. Composite ATS Score ────────────────────────────────────────────────
  // Weights: 50% skill match, 30% keyword NLP, 20% TF-IDF
  const skillRatio = jdSkillsFlat.length > 0 ? matchedSkills.length / jdSkillsFlat.length : kwRatio;
  let rawScore = (skillRatio * 50) + (kwRatio * 30) + (tfidfNorm * 20);
  if (jdSkillsFlat.length === 0) rawScore = (kwRatio * 70) + (tfidfNorm * 30);
  const atsScore = Math.min(100, Math.max(10, Math.round(rawScore)));

  // ── 8. Resume Quality Checks ──────────────────────────────────────────────
  const wordCount = resumeText.trim().split(/\s+/).length;
  const lowerResume = resumeText.toLowerCase();
  const missingSections = ['experience', 'education', 'skills', 'projects', 'summary']
    .filter(s => !lowerResume.includes(s));

  // Count quantified achievements (numbers in context)
  const quantifiedMatches = (resumeText.match(/\b\d+[\%\+x]?\b.*?(reduced|improved|increased|led|built|managed|delivered|achieved)/gi) || []).length;

  // ── 9. Detailed Suggestions ───────────────────────────────────────────────
  const suggestions = [];

  // Score-based headline
  if (atsScore >= 80) {
    suggestions.push({ type: 'success', text: '🎯 Excellent match! Your resume strongly aligns with this job description.' });
  } else if (atsScore >= 60) {
    suggestions.push({ type: 'warning', text: '👍 Good match. A few targeted additions can significantly improve your ATS ranking.' });
  } else if (atsScore >= 40) {
    suggestions.push({ type: 'warning', text: '⚠️ Moderate match. Tailor your resume with more keywords from the job description.' });
  } else {
    suggestions.push({ type: 'error', text: '❌ Low match. Carefully align your resume with the job requirements before applying.' });
  }

  // Skill gap suggestions by category
  for (const [cat, missing] of Object.entries(skillGapByCategory)) {
    const catLabel = cat.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
    suggestions.push({ type: 'skill-gap', text: `📌 ${catLabel}: Add "${missing.slice(0, 4).join('", "')}" to your resume.` });
  }

  // Section completeness
  if (missingSections.length > 0) {
    suggestions.push({ type: 'structure', text: `📄 Missing sections: Add clear headings for — ${missingSections.join(', ')}.` });
  }

  // Length advice
  if (wordCount < 150) {
    suggestions.push({ type: 'length', text: '📝 Resume too short. Add more detail about your experiences, projects and achievements.' });
  } else if (wordCount > 1200) {
    suggestions.push({ type: 'length', text: '✂️ Resume is too long. Trim to 1–2 pages by removing redundant content.' });
  }

  // Quantified achievements
  if (quantifiedMatches === 0) {
    suggestions.push({ type: 'impact', text: '📊 Add quantified achievements (e.g., "Improved load time by 40%", "Led team of 5") to stand out.' });
  }

  // Keyword density tip
  if (kwRatio < 0.3) {
    suggestions.push({ type: 'keywords', text: '🔑 Increase keyword overlap with the job description. Mirror the exact terms used in the JD.' });
  }

  return {
    atsScore,
    matchedSkills,
    missingSkills,
    skillGapByCategory,
    suggestions,
    wordCount,
    resumeSkillsCount: resumeSkillsFlat.length,
    jdSkillsCount: jdSkillsFlat.length,
    keywordMatchPercent: Math.round(kwRatio * 100),
    tfidfScore: Math.round(tfidfNorm * 100)
  };
}
