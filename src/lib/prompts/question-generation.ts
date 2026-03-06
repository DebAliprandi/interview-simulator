import { QuestionConfig, UserProfile } from '@/types';
import { profileToPromptContext } from '@/data/user-profile';

export function buildQuestionGenerationPrompt(
  config: QuestionConfig,
  profile: UserProfile
): string {
  const profileContext = profileToPromptContext(profile);

  const categoryInstructions: Record<string, string> = {
    behavioral: `Generate a behavioral interview question that requires the STAR method (Situation, Task, Action, Result) to answer well. Focus on past experiences. Themes: leadership, conflict resolution, failure/learning, teamwork, initiative, decision-making under pressure.`,
    case: `Generate an open-ended case interview question relevant to tech/media/product management. Test strategic thinking, analytical ability, and business judgment. Frame it as a realistic business scenario.`,
    situational: `Generate a situational judgment question presenting a hypothetical workplace scenario. Focus on scenarios relevant to product management, cross-functional collaboration, or stakeholder management.`,
  };

  const difficultyInstructions: Record<string, string> = {
    easy: 'Make the question straightforward, focusing on a single clear competency.',
    medium: 'Make the question moderately complex, requiring nuanced thinking and multiple considerations.',
    hard: 'Make the question highly challenging, involving ambiguity, competing priorities, or complex tradeoffs.',
  };

  const jdContext = config.jobDescription
    ? `\nJOB DESCRIPTION CONTEXT:\nThe candidate is preparing for a role described as follows:\n"""${config.jobDescription}"""\nTailor the question to skills and scenarios relevant to this specific role.`
    : '';

  return `You are an expert interview coach preparing questions for MBA candidates.

${profileContext}
${jdContext}

TASK: Generate exactly ONE ${config.category} interview question at ${config.difficulty} difficulty.

${categoryInstructions[config.category]}

${difficultyInstructions[config.difficulty]}

PERSONALIZATION REQUIREMENTS:
- The question should be relevant to the candidate's background and target roles
- Draw from themes in their career (product management, media/entertainment, data-driven decisions, consulting)
- Make the question feel like it could come from a real interviewer at a top tech or media company

Respond in this exact JSON format:
{
  "question": "The full interview question text",
  "context": "Optional brief setup or scenario context, or null if not needed",
  "suggestedTimeMinutes": <number>,
  "starRelevant": <boolean>
}

Return ONLY valid JSON, no additional text.`;
}
