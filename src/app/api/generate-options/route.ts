import { NextRequest, NextResponse } from 'next/server';
import { getAnthropicClient, MODEL, MAX_TOKENS } from '@/lib/anthropic';
import { buildOptionsGenerationPrompt } from '@/lib/prompts/options-generation';
import { userProfile } from '@/data/user-profile';
import { InterviewQuestion } from '@/types';

export async function POST(req: NextRequest) {
  try {
    const question: InterviewQuestion = await req.json();
    const client = getAnthropicClient();
    const prompt = buildOptionsGenerationPrompt(question, userProfile);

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
    return NextResponse.json(parsed.options);
  } catch (error) {
    console.error('Options generation error:', error);
    const message = error instanceof Error ? error.message : 'Failed to generate options';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
