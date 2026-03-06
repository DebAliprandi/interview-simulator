export type QuestionCategory = 'behavioral' | 'case' | 'situational';
export type Difficulty = 'easy' | 'medium' | 'hard';
export type AnswerMode = 'freeform' | 'multiple-choice';

export interface QuestionConfig {
  category: QuestionCategory;
  difficulty: Difficulty;
  jobDescription?: string;
}

export interface InterviewQuestion {
  id: string;
  question: string;
  category: QuestionCategory;
  difficulty: Difficulty;
  context?: string;
  suggestedTimeMinutes: number;
  starRelevant: boolean;
}

export interface ChoiceOption {
  id: string;
  text: string;
  isStrongest: boolean;
}

export interface UserAnswer {
  questionId: string;
  mode: AnswerMode;
  freeformText?: string;
  selectedOptionId?: string;
}

export interface STAREvaluation {
  situation: { present: boolean; feedback: string };
  task: { present: boolean; feedback: string };
  action: { present: boolean; feedback: string };
  result: { present: boolean; feedback: string };
}

export interface AnswerFeedback {
  overallScore: number;
  summary: string;
  strengths: string[];
  improvements: string[];
  starEvaluation?: STAREvaluation;
  suggestedAnswer: string;
  personalizedTips: string[];
}

export interface UserProfile {
  name: string;
  school: string;
  degree: string;
  graduationYear: number;
  workExperience: WorkExperience[];
  skills: string[];
  interests: string[];
  careerThemes: string[];
}

export interface WorkExperience {
  company: string;
  role: string;
  duration: string;
  highlights: string[];
  industry: string;
}

export interface SimulatorState {
  step: 'setup' | 'answering' | 'results';
  config: QuestionConfig | null;
  question: InterviewQuestion | null;
  answerMode: AnswerMode;
  choiceOptions: ChoiceOption[] | null;
  userAnswer: UserAnswer | null;
  feedback: AnswerFeedback | null;
  isLoading: boolean;
  error: string | null;
}
