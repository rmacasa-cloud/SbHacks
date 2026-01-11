import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: import.meta.env.VITE_OPENROUTER_API_KEY,
  baseURL: 'https://openrouter.ai/api/v1',
  dangerouslyAllowBrowser: true,
  defaultHeaders: {
    'HTTP-Referer': 'http://localhost:5174',
    'X-Title': 'TalkThrough'
  }
});

/**
 * Generate personalized behavioral interview questions based on resume content
 */
export async function generateResumeQuestions(resumeText, numQuestions = 3) {
  const truncated = resumeText.slice(0, 2500);
  
  const response = await openai.chat.completions.create({
    model: 'openai/gpt-3.5-turbo',
    messages: [{ 
      role: 'user', 
      content: `Generate ${numQuestions} behavioral interview questions for this resume. Reference their specific experiences. Return ONLY the questions, numbered.\n\nRESUME:\n${truncated}` 
    }],
    temperature: 0.7,
    max_tokens: 400
  });

  return response.choices[0].message.content
    .split('\n')
    .map(line => line.replace(/^\d+[\.\)]\s*/, '').trim())
    .filter(line => line.length > 20)
    .slice(0, numQuestions);
}