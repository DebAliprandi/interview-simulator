import { QuestionCategory, Difficulty } from '@/types';

export const CATEGORIES: { value: QuestionCategory; label: string; description: string; icon: string }[] = [
  {
    value: 'behavioral',
    label: 'Behavioral',
    description: 'STAR method questions about past experiences',
    icon: '💬',
  },
  {
    value: 'case',
    label: 'Case Study',
    description: 'Open-ended business strategy scenarios',
    icon: '📊',
  },
  {
    value: 'situational',
    label: 'Situational',
    description: 'Hypothetical workplace judgment calls',
    icon: '🎯',
  },
];

export const DIFFICULTIES: { value: Difficulty; label: string; color: string }[] = [
  { value: 'easy', label: 'Easy', color: 'emerald' },
  { value: 'medium', label: 'Medium', color: 'amber' },
  { value: 'hard', label: 'Hard', color: 'red' },
];
