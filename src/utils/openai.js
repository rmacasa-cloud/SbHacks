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

// Evaluate behavioral response
export async function evaluateBehavioralResponse(question, transcript) {
  // Pre-calculate word count to include in prompt and enforce caps
  const wordCount = transcript.trim().split(/\s+/).length;
  
  try {
    const prompt = `You are a calibrated behavioral interview evaluator. Be HONEST - not harsh, not lenient.

Question: "${question}"

Candidate's Response (${wordCount} words): "${transcript}"

===== CRITICAL SCORING RULES =====

LENGTH-BASED CAPS (non-negotiable):
- Under 25 words: MAXIMUM score is 3/10. This is too brief to evaluate properly.
- 25-50 words: MAXIMUM score is 6/10. Brief but might have some substance.
- 50-100 words: Can score up to 8/10 if content is good.
- 100+ words: Can score 9-10/10 if substantive and well-structured.

SCORE MEANINGS (be GENEROUS to decent answers):
- 9-10: Excellent. Specific example, clear actions, mentions results/impact. Reserve 10 for exceptional.
- 7-8: Good. This is the TARGET for solid answers. Has a real example, addresses the question well. Most competent answers should land here.
- 5-6: Below average. Attempts to answer but too generic, missing specifics, or partially off-topic.
- 3-4: Weak. Too brief, very vague, or doesn't really answer the question.
- 1-2: Poor. Off-topic, incoherent, or essentially a non-answer.

IMPORTANT: A decent answer with a real example should score 7+. Don't be stingy with 7s and 8s for solid responses.

HONESTY RULES:
- If the response is too short to have real strengths, write "Response too brief to demonstrate strengths"
- If the response is genuinely good, give it credit! Don't underscore solid answers.
- If the response is excellent with minimal issues, write "No significant improvements needed"
- Do NOT praise brevity - short answers are a problem, not a feature
- Do NOT invent weaknesses for good answers just to seem balanced
- A solid answer deserves a solid score (7-8). Don't be stingy.

===== YOUR EVALUATION =====

CONTENT_STRENGTHS:
- [List 1-3 GENUINE strengths. If none exist due to brevity/vagueness, write "Response too brief to demonstrate strengths"]

CONTENT_IMPROVEMENTS:
- [List 1-3 specific improvements. If answer is excellent, write "No significant improvements needed"]

DELIVERY_STRENGTHS:
- [List 1-2 communication strengths, OR "Response too brief to evaluate delivery"]

DELIVERY_IMPROVEMENTS:
- [List 1-2 delivery improvements, OR "No significant delivery improvements needed"]

SCORE: [Integer 1-10. Remember: ${wordCount} words means max score is ${wordCount < 25 ? '3' : wordCount < 50 ? '6' : wordCount < 100 ? '8' : '10'}. Solid answers with real examples deserve 7-8.]

OVERALL: [2-3 sentences. Be direct about quality. If too short, say so. If great, say so.]`;

    const response = await openai.chat.completions.create({
      model: 'openai/gpt-3.5-turbo',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.4, // Balanced: consistent but not rigid
      max_tokens: 500
    });

    const text = response.choices[0].message.content;
    const evaluation = parseEvaluation(text);
    
    // HARD ENFORCEMENT: Cap scores based on word count (LLM might ignore instructions)
    if (wordCount < 25 && evaluation.score > 3) {
      evaluation.score = 3;
      evaluation.overall = `[Response too brief at ${wordCount} words] ` + evaluation.overall;
    } else if (wordCount < 50 && evaluation.score > 6) {
      evaluation.score = 6;
      evaluation.overall = `[Response could use more detail at ${wordCount} words] ` + evaluation.overall;
    } else if (wordCount < 100 && evaluation.score > 8) {
      evaluation.score = 8;
    }
    
    return evaluation;
  } catch (error) {
    console.error('OpenAI error:', error);
    throw error;
  }
}

// Evaluate technical response
export async function evaluateTechnicalResponse(question, code, transcript, language) {
  // Pre-calculate metrics
  const codeLines = code.trim().split('\n').filter(line => line.trim()).length;
  const explanationWords = transcript.trim().split(/\s+/).length;
  
  try {
    const prompt = `You are a calibrated technical interview evaluator. Be accurate and honest.

Question: "${question}"
Language: ${language}

Code (${codeLines} non-empty lines):
\`\`\`${language.toLowerCase()}
${code}
\`\`\`

Verbal Explanation (${explanationWords} words): "${transcript}"

===== CRITICAL SCORING RULES =====

CODE ASSESSMENT:
- Empty/trivial code (<5 lines): MAXIMUM 3/10 for code portion
- Has syntax errors or won't run: MAXIMUM 4/10 for code portion
- Runs but wrong output: MAXIMUM 5/10 for code portion
- Correct but suboptimal: 6-7/10 for code portion
- Correct and reasonably efficient: 7-8/10 for code portion (most working solutions)
- Optimal with clean style: 9-10/10 for code portion

EXPLANATION ASSESSMENT:
- No explanation or <15 words: MAXIMUM 3/10 for explanation
- Describes approach without complexity: 6-7/10 for explanation
- Mentions complexity, even if brief: 7-8/10 for explanation
- Clear approach + good complexity analysis: 9-10/10 for explanation

FINAL SCORE = (Code Score × 0.6) + (Explanation Score × 0.4)

IMPORTANT: Working code with a decent explanation should score 7+. Be generous to solutions that work correctly.

HONESTY RULES:
- If code is wrong, say it's incorrect - don't sugarcoat
- If code is correct and works, give it credit! Working code deserves 7+
- If explanation is missing, that's a real problem - say so
- If everything works well, don't nitpick minor style preferences
- A working solution with decent explanation = 7-8. Be fair, not harsh.

===== YOUR EVALUATION =====

CODE_STRENGTHS:
- [List 1-3 genuine code strengths, OR "Code too minimal to evaluate" if <5 lines]

CODE_IMPROVEMENTS:
- [List 1-3 specific improvements. If code is optimal, write "No significant improvements needed"]

CODE_CORRECTNESS_SCORE: [1-10 based on correctness and efficiency]

EXPLANATION_STRENGTHS:
- [List 1-2 explanation strengths, OR "Explanation too brief to evaluate"]

EXPLANATION_IMPROVEMENTS:
- [List 1-2 improvements, OR "No significant improvements needed"]

EXPLANATION_SCORE: [1-10 based on clarity and completeness]

SCORE: [Integer. Calculate: CODE_CORRECTNESS_SCORE × 0.6 + EXPLANATION_SCORE × 0.4, rounded]

OVERALL: [2-3 sentences. Is code correct? Efficient? Was explanation clear? What's the main gap?]`;

    const response = await openai.chat.completions.create({
      model: 'openai/gpt-3.5-turbo',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.4,
      max_tokens: 600
    });

    const text = response.choices[0].message.content;
    const evaluation = parseEvaluation(text);
    
    // HARD ENFORCEMENT: Cap scores for missing components
    if (codeLines < 5 && evaluation.score > 3) {
      evaluation.score = 3;
      evaluation.overall = `[Code too minimal at ${codeLines} lines] ` + evaluation.overall;
    }
    if (explanationWords < 15 && evaluation.score > 4) {
      evaluation.score = Math.min(evaluation.score, 4);
      evaluation.overall = `[Explanation too brief at ${explanationWords} words] ` + evaluation.overall;
    }
    
    return evaluation;
  } catch (error) {
    console.error('OpenAI error:', error);
    throw error;
  }
}

// Generate conversational follow-up
export async function generateFollowUp(question, transcript) {
  const wordCount = transcript.trim().split(/\s+/).length;
  
  try {
    const prompt = `You are an interviewer. The candidate answered: "${transcript}" to the question: "${question}".

${wordCount < 30 ? 'The answer was very short. Ask them to elaborate with more specific details or an example.' : 
  wordCount < 60 ? 'The answer was brief. Ask about a specific aspect they mentioned to get more depth.' :
  'The answer had good detail. Give a brief acknowledgment and naturally transition.'}

Respond in 1-2 sentences. Be conversational and natural.`;

    const response = await openai.chat.completions.create({
      model: 'openai/gpt-3.5-turbo',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
      max_tokens: 100
    });

    return response.choices[0].message.content;
  } catch (error) {
    console.error('OpenAI error:', error);
    return "Could you tell me more about that?";
  }
}

// Parse evaluation - improved to handle "no strengths" cases
function parseEvaluation(text) {
  const evaluation = {
    contentStrengths: [],
    contentImprovements: [],
    deliveryStrengths: [],
    deliveryImprovements: [],
    score: 5,
    overall: ''
  };

  try {
    const extractBullets = (section) => {
      const bullets = section.split('\n')
        .filter(line => line.trim().startsWith('-') || line.trim().match(/^\d+\./))
        .map(line => line.replace(/^[-\d.]\s*/, '').trim())
        .filter(line => line.length > 0);
      
      // If the section explicitly says "none" or "too brief", return that as a single item
      if (bullets.length === 0) {
        const lowerSection = section.toLowerCase();
        if (lowerSection.includes('too brief') || lowerSection.includes('too short') || lowerSection.includes('too minimal')) {
          return ['Response too brief to evaluate'];
        }
        if (lowerSection.includes('no significant') || lowerSection.includes('none needed') || lowerSection.includes('no improvements')) {
          return ['No significant improvements needed'];
        }
      }
      
      return bullets;
    };

    // Extract sections - behavioral
    const contentStrengthsMatch = text.match(/CONTENT_STRENGTHS?:([\s\S]*?)(?=CONTENT_IMPROVEMENTS?:|CODE_IMPROVEMENTS?:|$)/i);
    const contentImprovementsMatch = text.match(/CONTENT_IMPROVEMENTS?:([\s\S]*?)(?=DELIVERY_STRENGTHS?:|EXPLANATION_STRENGTHS?:|CODE_CORRECTNESS_SCORE:|$)/i);
    const deliveryStrengthsMatch = text.match(/DELIVERY_STRENGTHS?:([\s\S]*?)(?=DELIVERY_IMPROVEMENTS?:|EXPLANATION_IMPROVEMENTS?:|$)/i);
    const deliveryImprovementsMatch = text.match(/DELIVERY_IMPROVEMENTS?:([\s\S]*?)(?=SCORE:|EXPLANATION_SCORE:|$)/i);
    
    // Extract sections - technical
    const codeStrengthsMatch = text.match(/CODE_STRENGTHS?:([\s\S]*?)(?=CODE_IMPROVEMENTS?:|$)/i);
    const codeImprovementsMatch = text.match(/CODE_IMPROVEMENTS?:([\s\S]*?)(?=CODE_CORRECTNESS_SCORE:|$)/i);
    const explanationStrengthsMatch = text.match(/EXPLANATION_STRENGTHS?:([\s\S]*?)(?=EXPLANATION_IMPROVEMENTS?:|$)/i);
    const explanationImprovementsMatch = text.match(/EXPLANATION_IMPROVEMENTS?:([\s\S]*?)(?=EXPLANATION_SCORE:|$)/i);

    // Populate evaluation object
    if (contentStrengthsMatch) {
      evaluation.contentStrengths = extractBullets(contentStrengthsMatch[1]);
    } else if (codeStrengthsMatch) {
      evaluation.contentStrengths = extractBullets(codeStrengthsMatch[1]);
    }

    if (contentImprovementsMatch) {
      evaluation.contentImprovements = extractBullets(contentImprovementsMatch[1]);
    } else if (codeImprovementsMatch) {
      evaluation.contentImprovements = extractBullets(codeImprovementsMatch[1]);
    }

    if (deliveryStrengthsMatch) {
      evaluation.deliveryStrengths = extractBullets(deliveryStrengthsMatch[1]);
    } else if (explanationStrengthsMatch) {
      evaluation.deliveryStrengths = extractBullets(explanationStrengthsMatch[1]);
    }

    if (deliveryImprovementsMatch) {
      evaluation.deliveryImprovements = extractBullets(deliveryImprovementsMatch[1]);
    } else if (explanationImprovementsMatch) {
      evaluation.deliveryImprovements = extractBullets(explanationImprovementsMatch[1]);
    }

    // Extract score - try multiple patterns
    let scoreMatch = text.match(/(?:^|\n)SCORE:\s*(\d+(?:\.\d+)?)/im);
    if (scoreMatch) {
      evaluation.score = Math.round(parseFloat(scoreMatch[1]));
    } else {
      // Try to find score in OVERALL text
      const overallScoreMatch = text.match(/score of (\d+(?:\.\d+)?)|scored? (\d+(?:\.\d+)?)|rating of (\d+(?:\.\d+)?)/i);
      if (overallScoreMatch) {
        const score = overallScoreMatch[1] || overallScoreMatch[2] || overallScoreMatch[3];
        evaluation.score = Math.round(parseFloat(score));
      } else {
        // Try to calculate from CODE_CORRECTNESS_SCORE and EXPLANATION_SCORE
        const codeScoreMatch = text.match(/CODE_CORRECTNESS_SCORE:\s*(\d+)/i);
        const explScoreMatch = text.match(/EXPLANATION_SCORE:\s*(\d+)/i);
        if (codeScoreMatch && explScoreMatch) {
          const codeScore = parseInt(codeScoreMatch[1]);
          const explScore = parseInt(explScoreMatch[1]);
          evaluation.score = Math.round(codeScore * 0.6 + explScore * 0.4);
        }
      }
    }
    
    // Clamp score to valid range
    evaluation.score = Math.max(1, Math.min(10, evaluation.score));

    // Extract overall
    const overallMatch = text.match(/OVERALL:\s*([\s\S]+?)(?:\n\n|$)/i);
    if (overallMatch) {
      evaluation.overall = overallMatch[1].trim();
    } else {
      evaluation.overall = "Evaluation completed. Review the detailed feedback above.";
    }
    
    // Ensure arrays aren't empty - provide defaults
    if (evaluation.contentStrengths.length === 0) {
      evaluation.contentStrengths = ['No specific strengths identified'];
    }
    if (evaluation.contentImprovements.length === 0) {
      evaluation.contentImprovements = ['Provide more specific details and examples'];
    }

  } catch (error) {
    console.error('Error parsing evaluation:', error);
    evaluation.overall = "Error parsing feedback. Please try again.";
  }

  return evaluation;
}