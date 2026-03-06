'use client';

import { useReducer, useCallback } from 'react';
import {
  SimulatorState,
  QuestionConfig,
  InterviewQuestion,
  AnswerMode,
  ChoiceOption,
  UserAnswer,
  AnswerFeedback,
} from '@/types';

type Action =
  | { type: 'SET_CONFIG'; payload: QuestionConfig }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_QUESTION'; payload: InterviewQuestion }
  | { type: 'SET_ANSWER_MODE'; payload: AnswerMode }
  | { type: 'SET_CHOICE_OPTIONS'; payload: ChoiceOption[] }
  | { type: 'SET_FEEDBACK'; payload: AnswerFeedback }
  | { type: 'SET_ERROR'; payload: string }
  | { type: 'GO_TO_STEP'; payload: SimulatorState['step'] }
  | { type: 'RESET' };

const initialState: SimulatorState = {
  step: 'setup',
  config: null,
  question: null,
  answerMode: 'freeform',
  choiceOptions: null,
  userAnswer: null,
  feedback: null,
  isLoading: false,
  error: null,
};

function reducer(state: SimulatorState, action: Action): SimulatorState {
  switch (action.type) {
    case 'SET_CONFIG':
      return { ...state, config: action.payload };
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload, error: action.payload ? null : state.error };
    case 'SET_QUESTION':
      return { ...state, question: action.payload, step: 'answering' };
    case 'SET_ANSWER_MODE':
      return { ...state, answerMode: action.payload };
    case 'SET_CHOICE_OPTIONS':
      return { ...state, choiceOptions: action.payload };
    case 'SET_FEEDBACK':
      return { ...state, feedback: action.payload, step: 'results' };
    case 'SET_ERROR':
      return { ...state, error: action.payload, isLoading: false };
    case 'GO_TO_STEP':
      return { ...state, step: action.payload };
    case 'RESET':
      return initialState;
    default:
      return state;
  }
}

export function useSimulatorState() {
  const [state, dispatch] = useReducer(reducer, initialState);

  const generateQuestion = useCallback(async (config: QuestionConfig) => {
    dispatch({ type: 'SET_CONFIG', payload: config });
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      const res = await fetch('/api/generate-question', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to generate question');
      }
      const question: InterviewQuestion = await res.json();
      dispatch({ type: 'SET_QUESTION', payload: question });
    } catch (err) {
      dispatch({ type: 'SET_ERROR', payload: err instanceof Error ? err.message : 'Failed to generate question' });
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  }, []);

  const generateOptions = useCallback(async (question: InterviewQuestion) => {
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      const res = await fetch('/api/generate-options', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(question),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to generate options');
      }
      const options: ChoiceOption[] = await res.json();
      dispatch({ type: 'SET_CHOICE_OPTIONS', payload: options });
    } catch (err) {
      dispatch({ type: 'SET_ERROR', payload: err instanceof Error ? err.message : 'Failed to generate options' });
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  }, []);

  const submitAnswer = useCallback(
    async (answer: UserAnswer, question: InterviewQuestion, choiceOptions?: ChoiceOption[]) => {
      dispatch({ type: 'SET_LOADING', payload: true });
      try {
        const res = await fetch('/api/evaluate-answer', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ question, answer, choiceOptions }),
        });
        if (!res.ok) {
          const err = await res.json();
          throw new Error(err.error || 'Failed to evaluate answer');
        }
        const feedback: AnswerFeedback = await res.json();
        dispatch({ type: 'SET_FEEDBACK', payload: feedback });
      } catch (err) {
        dispatch({ type: 'SET_ERROR', payload: err instanceof Error ? err.message : 'Failed to evaluate answer' });
      } finally {
        dispatch({ type: 'SET_LOADING', payload: false });
      }
    },
    []
  );

  const setAnswerMode = useCallback((mode: AnswerMode) => {
    dispatch({ type: 'SET_ANSWER_MODE', payload: mode });
  }, []);

  const reset = useCallback(() => {
    dispatch({ type: 'RESET' });
  }, []);

  const tryAgain = useCallback(() => {
    dispatch({ type: 'GO_TO_STEP', payload: 'answering' });
  }, []);

  return { state, generateQuestion, generateOptions, submitAnswer, setAnswerMode, reset, tryAgain };
}
