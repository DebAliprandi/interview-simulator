import { NextRequest, NextResponse } from 'next/server';
import { getAnthropicClient, MODEL, MAX_TOKENS } from '@/lib/anthropic';
import { buildAnswerEvaluationPrompt } from '@/lib/prompts/answer-evaluation';
import { userProfile } from '@/data/user-profile';
import { InterviewQuestion, UserAnswer, ChoiceOption } from '@/types';

export async function POST(req: NextRequest) {
  try {
    const body: {
      question: InterviewQuestion;
      answer: UserAnswer;
      choiceOptions?: ChoiceOption[];
    } = await req.json();

    const client = getAnthropicClient();
    const prompt = buildAnswerEvaluationPrompt(
      body.question,
      body.answer,
      userProfile,
      body.choiceOptions
    );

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
    return NextResponse.json(parsed);
  } catch (error) {
    console.error('Answer evaluation error:', error);
    const message = error instanceof Error ? error.message : 'Failed to evaluate answer';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
