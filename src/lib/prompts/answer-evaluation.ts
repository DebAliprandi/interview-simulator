import { InterviewQuestion, UserAnswer, UserProfile, ChoiceOption } from '@/types';
import { profileToPromptContext } from '@/data/user-profile';

export function buildAnswerEvaluationPrompt(
  question: InterviewQuestion,
  answer: UserAnswer,
  profile: UserProfile,
  choiceOptions?: ChoiceOption[]
): string {
  const profileContext = profileToPromptContext(profile);

  const answerText =
    answer.mode === 'freeform'
      ? answer.freeformText
      : `Selected option: ${choiceOptions?.find((o) => o.id === answer.selectedOptionId)?.text}`;

  const starInstruction = question.starRelevant
    ? `
STAR FRAMEWORK EVALUATION:
Since this is a behavioral question, evaluate the answer against the STAR framework:
- Situation: Did they clearly describe the context/setting?
- Task: Did they explain their specific responsibility or challenge?
- Action: Did they detail the specific steps THEY took (not the team)?
- Result: Did they quantify outcomes or describe the impact?

For each STAR element, set "present" to true/false and provide specific feedback.`
    : 'Set starEvaluation to null since this is not a behavioral question.';

  return `You are a senior interview coach who has coached hundreds of MBA candidates at top business schools. You are evaluating an interview answer.

${profileContext}

INTERVIEW QUESTION:
Category: ${question.category}
Difficulty: ${question.difficulty}
Question: "${question.question}"
${question.context ? `Context: ${question.context}` : ''}

CANDIDATE'S ANSWER:
${answerText}

EVALUATION INSTRUCTIONS:
1. Score the answer from 1-10 (10 = exceptional, 7 = solid, 4 = needs work, 1 = off-track)
2. Identify 2-4 specific strengths
3. Identify 2-4 specific areas for improvement
4. Provide a model answer the candidate can study
5. Give 2-3 personalized tips based on their specific background

${starInstruction}

Consider the candidate's actual work experience when evaluating. If they reference real experiences from Streamline Tech or Apex Strategy Group, assess whether they leverage those stories effectively.

Respond in this exact JSON format:
{
  "overallScore": <number 1-10>,
  "summary": "2-3 sentence overall assessment",
  "strengths": ["strength 1", "strength 2"],
  "improvements": ["improvement 1", "improvement 2"],
  "starEvaluation": {
    "situation": { "present": <boolean>, "feedback": "..." },
    "task": { "present": <boolean>, "feedback": "..." },
    "action": { "present": <boolean>, "feedback": "..." },
    "result": { "present": <boolean>, "feedback": "..." }
  },
  "suggestedAnswer": "A model answer using the candidate's actual background...",
  "personalizedTips": ["tip 1", "tip 2"]
}

If starEvaluation is not applicable, set it to null.
Return ONLY valid JSON, no additional text.`;
}
