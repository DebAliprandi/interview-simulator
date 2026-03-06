import { NextRequest, NextResponse } from 'next/server';
import { getAnthropicClient, MODEL, MAX_TOKENS } from '@/lib/anthropic';
import { buildQuestionGenerationPrompt } from '@/lib/prompts/question-generation';
import { userProfile } from '@/data/user-profile';
import { QuestionConfig, InterviewQuestion } from '@/types';
import { randomUUID } from 'crypto';

export async function POST(req: NextRequest) {
  try {
    const config: QuestionConfig = await req.json();
    const client = getAnthropicClient();
    const prompt = buildQuestionGenerationPrompt(config, userProfile);

    const message = await client.messages.create({
      model: MODEL,
      max_tokens: MAX_TOKENS,
      messages: [{ role: 'user', content: prompt }],
    });

    const textBlock = message.content.find((block) => block.type === 'text');
    if (!textBlock || textBlock.type !== 'text') {
      throw new Error('No text content in response');
    }

    const parsed = JSON.parse(textBlock.text);

    const question: InterviewQuestion = {
      id: randomUUID(),
      question: parsed.question,
      category: config.category,
      difficulty: config.difficulty,
      context: parsed.context || undefined,
      suggestedTimeMinutes: parsed.suggestedTimeMinutes,
      starRelevant: parsed.starRelevant,
    };

    return NextResponse.json(question);
  } catch (error) {
    console.error('Question generation error:', error);
    const message = error instanceof Error ? error.message : 'Failed to generate question';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
