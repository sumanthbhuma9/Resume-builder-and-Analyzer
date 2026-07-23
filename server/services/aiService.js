/**
 * AI Service for Resume Enhancement using Gemini API with intelligent local fallback.
 */

// Fallback high-quality summary generator when API key is leaked/quota-exceeded or offline
function generateLocalEnhancedSummary(currentSummary, profession, skills = []) {
  const prof = profession ? profession.trim() : 'Professional';
  const skillList = skills.length > 0 ? skills.slice(0, 5).join(', ') : '';

  let summary = '';

  if (currentSummary && currentSummary.trim().length > 15) {
    // Enhance existing text
    const cleanCurrent = currentSummary.trim().replace(/\.$/, '');
    summary = `Results-driven ${prof} with expertise in ${skillList || 'modern industry standards'}. ${cleanCurrent}. Proven track record of delivering high-quality solutions, optimizing workflows, and driving measurable impact across collaborative projects.`;
  } else {
    // Generate fresh summary based on profession & skills
    summary = `Dynamic and detail-oriented ${prof} skilled in ${skillList || 'key technologies and industry best practices'}. Passionate about leveraging strong problem-solving abilities to build scalable, high-performance solutions. Adept at collaborative team environments, continuous learning, and executing complex deliverables efficiently.`;
  }

  return summary;
}

export async function enhanceSummaryWithGemini(currentSummary, profession, skills = []) {
  const apiKey = process.env.GEMINI_API_KEY || process.env.OPENAI_API_KEY;

  if (!apiKey || apiKey.includes('your_') || apiKey.length < 10) {
    console.log('Gemini API key not configured. Using local intelligent enhancement.');
    return generateLocalEnhancedSummary(currentSummary, profession, skills);
  }

  const prompt = `You are an expert ATS resume writer. Improve the following professional summary for a ${profession || 'Professional'}.
Skills: ${skills.join(', ') || 'General Technical Skills'}
Current Summary: ${currentSummary || 'None provided'}

Write a concise, impactful 3-4 sentence professional summary. Use strong action verbs, emphasize key achievements, and optimize for ATS keywords. Return ONLY the improved summary text without quotes, formatting, or commentary.`;

  // Try Gemini 2.0 Flash / 1.5 Flash models via Google REST API
  const models = ['gemini-2.0-flash', 'gemini-1.5-flash-latest', 'gemini-1.5-flash'];

  for (const model of models) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            maxOutputTokens: 250,
            temperature: 0.7,
          }
        })
      });

      const data = await response.json();

      if (response.ok && data.candidates && data.candidates[0]?.content?.parts[0]?.text) {
        const text = data.candidates[0].content.parts[0].text.trim();
        return text;
      }

      if (data.error?.message?.includes('leaked') || data.error?.code === 403) {
        console.warn(`Gemini API key rejected (${data.error.message}). Falling back to local AI summary generator.`);
        break; // Stop trying other models if key is revoked
      }
    } catch (err) {
      console.warn(`Gemini model ${model} fetch failed:`, err.message);
    }
  }

  // Fallback to local AI summary generator if API key is revoked or network fails
  return generateLocalEnhancedSummary(currentSummary, profession, skills);
}
