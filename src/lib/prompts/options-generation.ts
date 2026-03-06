import { InterviewQuestion, UserProfile } from '@/types';
import { profileToPromptContext } from '@/data/user-profile';

export function buildOptionsGenerationPrompt(
  question: InterviewQuestion,
  profile: UserProfile
): string {
  const profileContext = profileToPromptContext(profile);

  return `You are an expert interview coach creating multiple-choice options for an interview question.

${profileContext}

QUESTION: "${question.question}"
Category: ${question.category}
${question.context ? `Context: ${question.context}` : ''}

Generate exactly 4 answer options (A, B, C, D) where:
- One option is the strongest/best answer
- One option is a reasonable but not optimal answer
- One option is a weak answer that misses key points
- One option is an incorrect or counterproductive approach

All options should be realistic responses a candidate might give.
Make options 2-4 sentences each. Do NOT make the best answer obviously longer than others.
Randomize which letter is the strongest answer.

Respond in this exact JSON format:
{
  "options": [
    { "id": "A", "text": "...", "isStrongest": <boolean> },
    { "id": "B", "text": "...", "isStrongest": <boolean> },
    { "id": "C", "text": "...", "isStrongest": <boolean> },
    { "id": "D", "text": "...", "isStrongest": <boolean> }
  ]
}

Return ONLY valid JSON, no additional text.`;
}
