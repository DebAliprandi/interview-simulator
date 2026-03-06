'use client';

import { useState } from 'react';
import { useSimulatorState } from '@/hooks/useSimulatorState';
import { QuestionCategory, Difficulty, AnswerMode } from '@/types';
import { CATEGORIES, DIFFICULTIES } from '@/lib/constants';

/* ─── Score Ring ─── */
function ScoreRing({ score }: { score: number }) {
  const circumference = 2 * Math.PI * 45;
  const offset = circumference - (score / 10) * circumference;
  const color =
    score >= 7 ? 'text-success' : score >= 4 ? 'text-warning' : 'text-danger';

  return (
    <div className="relative w-28 h-28 mx-auto">
      <svg className="w-28 h-28 -rotate-90" viewBox="0 0 100 100">
        <circle cx="50" cy="50" r="45" fill="none" strokeWidth="6" className="stroke-surface-light" />
        <circle
          cx="50" cy="50" r="45" fill="none" strokeWidth="6"
          strokeLinecap="round"
          className={`${color} animate-score-fill`}
          style={{
            stroke: 'currentColor',
            strokeDasharray: circumference,
            strokeDashoffset: offset,
          }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className={`text-3xl font-bold ${color}`}>{score}</span>
        <span className="text-xs text-muted">/10</span>
      </div>
    </div>
  );
}

/* ─── Main Simulator Page ─── */
export default function SimulatorPage() {
  const { state, generateQuestion, generateOptions, submitAnswer, setAnswerMode, reset, tryAgain } =
    useSimulatorState();

  // Setup form state
  const [category, setCategory] = useState<QuestionCategory>('behavioral');
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [showJD, setShowJD] = useState(false);
  const [jobDescription, setJobDescription] = useState('');

  // Answer state
  const [freeformText, setFreeformText] = useState('');
  const [selectedOption, setSelectedOption] = useState<string | null>(null);

  /* ─── SETUP STEP ─── */
  if (state.step === 'setup') {
    return (
      <div className="max-w-3xl mx-auto px-6 py-12 animate-fade-in">
        <h1 className="text-3xl font-bold mb-2">Interview Practice</h1>
        <p className="text-muted mb-8">
          Choose your question type and difficulty to get started.
        </p>

        {/* Category Selection */}
        <div className="mb-8">
          <label className="block text-sm font-medium text-muted mb-3">Question Type</label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.value}
                onClick={() => setCategory(cat.value)}
                className={`p-4 rounded-xl border text-left transition-all ${
                  category === cat.value
                    ? 'border-primary bg-primary/10 shadow-lg shadow-primary/10'
                    : 'border-border bg-surface/50 hover:border-border-light'
                }`}
              >
                <div className="text-2xl mb-2">{cat.icon}</div>
                <div className="font-semibold text-sm">{cat.label}</div>
                <div className="text-xs text-muted mt-1">{cat.description}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Difficulty Selection */}
        <div className="mb-8">
          <label className="block text-sm font-medium text-muted mb-3">Difficulty</label>
          <div className="flex gap-3">
            {DIFFICULTIES.map((diff) => {
              const colorClasses: Record<string, string> = {
                emerald: difficulty === diff.value ? 'border-success bg-success/10 text-success' : '',
                amber: difficulty === diff.value ? 'border-warning bg-warning/10 text-warning' : '',
                red: difficulty === diff.value ? 'border-danger bg-danger/10 text-danger' : '',
              };
              return (
                <button
                  key={diff.value}
                  onClick={() => setDifficulty(diff.value)}
                  className={`px-6 py-2.5 rounded-lg border font-medium text-sm transition-all ${
                    colorClasses[diff.color] ||
                    'border-border bg-surface/50 hover:border-border-light text-muted'
                  }`}
                >
                  {diff.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Job Description */}
        <div className="mb-8">
          <button
            onClick={() => setShowJD(!showJD)}
            className="flex items-center gap-2 text-sm text-muted hover:text-foreground transition-colors"
          >
            <svg
              className={`w-4 h-4 transition-transform ${showJD ? 'rotate-90' : ''}`}
              fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5" />
            </svg>
            Tailor to a specific job description
          </button>
          {showJD && (
            <div className="mt-3 animate-fade-in">
              <textarea
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Paste the job description text here..."
                rows={6}
                className="w-full rounded-xl border border-border bg-surface/50 px-4 py-3 text-sm text-foreground placeholder:text-muted/50 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary resize-y"
              />
            </div>
          )}
        </div>

        {/* Error */}
        {state.error && (
          <div className="mb-6 p-4 rounded-xl border border-danger/30 bg-danger-bg/30 text-sm text-danger">
            {state.error}
          </div>
        )}

        {/* Generate Button */}
        <button
          onClick={() =>
            generateQuestion({
              category,
              difficulty,
              jobDescription: showJD && jobDescription ? jobDescription : undefined,
            })
          }
          disabled={state.isLoading}
          className="w-full py-4 bg-primary hover:bg-primary-hover disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold rounded-xl transition-all text-lg flex items-center justify-center gap-3"
        >
          {state.isLoading ? (
            <>
              <svg className="w-5 h-5 animate-spin" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" className="opacity-25" />
                <path d="M4 12a8 8 0 018-8" stroke="currentColor" strokeWidth="3" strokeLinecap="round" className="opacity-75" />
              </svg>
              Generating your question...
            </>
          ) : (
            'Generate Question'
          )}
        </button>
      </div>
    );
  }

  /* ─── ANSWERING STEP ─── */
  if (state.step === 'answering' && state.question) {
    const q = state.question;
    const canSubmit =
      state.answerMode === 'freeform'
        ? freeformText.trim().length > 0
        : selectedOption !== null;

    const handleSubmit = () => {
      submitAnswer(
        {
          questionId: q.id,
          mode: state.answerMode,
          freeformText: state.answerMode === 'freeform' ? freeformText : undefined,
          selectedOptionId: state.answerMode === 'multiple-choice' ? selectedOption! : undefined,
        },
        q,
        state.choiceOptions || undefined
      );
    };

    const handleModeSwitch = (mode: AnswerMode) => {
      setAnswerMode(mode);
      if (mode === 'multiple-choice' && !state.choiceOptions) {
        generateOptions(q);
      }
    };

    return (
      <div className="max-w-3xl mx-auto px-6 py-12 animate-fade-in">
        {/* Question Card */}
        <div className="rounded-xl border border-border bg-surface/50 p-6 mb-8">
          <div className="flex items-center gap-2 mb-4">
            <span className="px-2.5 py-1 rounded-md bg-primary/10 text-primary text-xs font-medium capitalize">
              {q.category}
            </span>
            <span
              className={`px-2.5 py-1 rounded-md text-xs font-medium capitalize ${
                q.difficulty === 'easy'
                  ? 'bg-success/10 text-success'
                  : q.difficulty === 'medium'
                  ? 'bg-warning/10 text-warning'
                  : 'bg-danger/10 text-danger'
              }`}
            >
              {q.difficulty}
            </span>
            {q.starRelevant && (
              <span className="px-2.5 py-1 rounded-md bg-accent/10 text-accent text-xs font-medium">
                STAR
              </span>
            )}
            <span className="ml-auto text-xs text-muted">
              ~{q.suggestedTimeMinutes} min
            </span>
          </div>
          {q.context && (
            <p className="text-sm text-muted mb-3 italic">{q.context}</p>
          )}
          <p className="text-lg font-medium leading-relaxed">{q.question}</p>
        </div>

        {/* Answer Mode Toggle */}
        <div className="flex rounded-lg border border-border overflow-hidden mb-6">
          <button
            onClick={() => handleModeSwitch('freeform')}
            className={`flex-1 py-2.5 text-sm font-medium transition-colors ${
              state.answerMode === 'freeform'
                ? 'bg-primary text-white'
                : 'bg-surface/50 text-muted hover:text-foreground'
            }`}
          >
            Free-form Answer
          </button>
          <button
            onClick={() => handleModeSwitch('multiple-choice')}
            className={`flex-1 py-2.5 text-sm font-medium transition-colors ${
              state.answerMode === 'multiple-choice'
                ? 'bg-primary text-white'
                : 'bg-surface/50 text-muted hover:text-foreground'
            }`}
          >
            Multiple Choice
          </button>
        </div>

        {/* Answer Input */}
        {state.answerMode === 'freeform' ? (
          <div className="mb-6">
            <textarea
              value={freeformText}
              onChange={(e) => setFreeformText(e.target.value)}
              placeholder={
                q.starRelevant
                  ? 'Use the STAR method: Start by describing the Situation, then the Task, the Actions you took, and the Results...'
                  : 'Type your answer here...'
              }
              rows={10}
              className="w-full rounded-xl border border-border bg-surface/50 px-4 py-3 text-sm text-foreground placeholder:text-muted/50 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary resize-y"
            />
            <div className="text-xs text-muted mt-2 text-right">
              {freeformText.length} characters
            </div>
          </div>
        ) : state.isLoading && !state.choiceOptions ? (
          <div className="mb-6 flex items-center justify-center py-12 text-muted">
            <svg className="w-5 h-5 animate-spin mr-3" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" className="opacity-25" />
              <path d="M4 12a8 8 0 018-8" stroke="currentColor" strokeWidth="3" strokeLinecap="round" className="opacity-75" />
            </svg>
            Generating answer options...
          </div>
        ) : state.choiceOptions ? (
          <div className="mb-6 space-y-3">
            {state.choiceOptions.map((option) => (
              <button
                key={option.id}
                onClick={() => setSelectedOption(option.id)}
                className={`w-full text-left p-4 rounded-xl border transition-all ${
                  selectedOption === option.id
                    ? 'border-primary bg-primary/10'
                    : 'border-border bg-surface/50 hover:border-border-light'
                }`}
              >
                <div className="flex gap-3">
                  <span
                    className={`w-7 h-7 rounded-full border-2 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5 ${
                      selectedOption === option.id
                        ? 'border-primary bg-primary text-white'
                        : 'border-border-light text-muted'
                    }`}
                  >
                    {option.id}
                  </span>
                  <span className="text-sm leading-relaxed">{option.text}</span>
                </div>
              </button>
            ))}
          </div>
        ) : null}

        {/* Error */}
        {state.error && (
          <div className="mb-6 p-4 rounded-xl border border-danger/30 bg-danger-bg/30 text-sm text-danger">
            {state.error}
          </div>
        )}

        {/* Submit */}
        <div className="flex gap-3">
          <button
            onClick={reset}
            className="px-6 py-3 rounded-xl border border-border text-sm font-medium text-muted hover:text-foreground hover:border-border-light transition-colors"
          >
            Back
          </button>
          <button
            onClick={handleSubmit}
            disabled={!canSubmit || state.isLoading}
            className="flex-1 py-3 bg-primary hover:bg-primary-hover disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold rounded-xl transition-all flex items-center justify-center gap-3"
          >
            {state.isLoading && state.answerMode === 'freeform' || (state.isLoading && state.choiceOptions) ? (
              <>
                <svg className="w-5 h-5 animate-spin" viewBox="0 0 24 24" fill="none">
                  <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" className="opacity-25" />
                  <path d="M4 12a8 8 0 018-8" stroke="currentColor" strokeWidth="3" strokeLinecap="round" className="opacity-75" />
                </svg>
                Analyzing your answer...
              </>
            ) : (
              'Submit Answer'
            )}
          </button>
        </div>
      </div>
    );
  }

  /* ─── RESULTS STEP ─── */
  if (state.step === 'results' && state.feedback && state.question) {
    const fb = state.feedback;
    const q = state.question;

    return (
      <div className="max-w-3xl mx-auto px-6 py-12 animate-fade-in">
        <h2 className="text-2xl font-bold mb-6">Your Feedback</h2>

        {/* Question Recap */}
        <div className="rounded-xl border border-border bg-surface/50 p-4 mb-6">
          <p className="text-sm text-muted mb-1">Question:</p>
          <p className="text-sm font-medium">{q.question}</p>
        </div>

        {/* Score */}
        <div className="rounded-xl border border-border bg-surface/50 p-6 mb-6 text-center">
          <ScoreRing score={fb.overallScore} />
          <p className="mt-4 text-muted text-sm max-w-lg mx-auto">{fb.summary}</p>
        </div>

        {/* Strengths & Improvements */}
        <div className="grid md:grid-cols-2 gap-4 mb-6">
          <div className="rounded-xl border border-success/20 bg-success-bg/20 p-5">
            <h3 className="font-semibold text-success text-sm mb-3 flex items-center gap-2">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
              </svg>
              Strengths
            </h3>
            <ul className="space-y-2">
              {fb.strengths.map((s, i) => (
                <li key={i} className="text-sm text-foreground/90 flex gap-2">
                  <span className="text-success mt-0.5 shrink-0">+</span>
                  {s}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-xl border border-warning/20 bg-warning-bg/20 p-5">
            <h3 className="font-semibold text-warning text-sm mb-3 flex items-center gap-2">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 3.75h.008v.008H12v-.008Z" />
              </svg>
              Areas for Improvement
            </h3>
            <ul className="space-y-2">
              {fb.improvements.map((imp, i) => (
                <li key={i} className="text-sm text-foreground/90 flex gap-2">
                  <span className="text-warning mt-0.5 shrink-0">!</span>
                  {imp}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* STAR Breakdown */}
        {fb.starEvaluation && (
          <div className="rounded-xl border border-accent/20 bg-surface/50 p-5 mb-6">
            <h3 className="font-semibold text-accent text-sm mb-4 flex items-center gap-2">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M11.48 3.499a.562.562 0 0 1 1.04 0l2.125 5.111a.563.563 0 0 0 .475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 0 0-.182.557l1.285 5.385a.562.562 0 0 1-.84.61l-4.725-2.885a.562.562 0 0 0-.586 0L6.982 20.54a.562.562 0 0 1-.84-.61l1.285-5.386a.562.562 0 0 0-.182-.557l-4.204-3.602a.562.562 0 0 1 .321-.988l5.518-.442a.563.563 0 0 0 .475-.345L11.48 3.5Z" />
              </svg>
              STAR Framework Analysis
            </h3>
            <div className="space-y-3">
              {(
                [
                  ['Situation', fb.starEvaluation.situation],
                  ['Task', fb.starEvaluation.task],
                  ['Action', fb.starEvaluation.action],
                  ['Result', fb.starEvaluation.result],
                ] as const
              ).map(([label, data]) => (
                <div key={label} className="flex gap-3 items-start">
                  <span
                    className={`mt-1 w-5 h-5 rounded-full flex items-center justify-center text-xs shrink-0 ${
                      data.present
                        ? 'bg-success/20 text-success'
                        : 'bg-danger/20 text-danger'
                    }`}
                  >
                    {data.present ? '✓' : '✗'}
                  </span>
                  <div>
                    <span className="text-sm font-medium">{label}</span>
                    <p className="text-sm text-muted mt-0.5">{data.feedback}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Suggested Answer */}
        <details className="rounded-xl border border-border bg-surface/50 mb-6 group">
          <summary className="p-5 cursor-pointer text-sm font-semibold flex items-center justify-between">
            Model Answer
            <svg className="w-4 h-4 text-muted transition-transform group-open:rotate-180" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
            </svg>
          </summary>
          <div className="px-5 pb-5 text-sm text-foreground/80 leading-relaxed whitespace-pre-wrap">
            {fb.suggestedAnswer}
          </div>
        </details>

        {/* Personalized Tips */}
        {fb.personalizedTips.length > 0 && (
          <div className="rounded-xl border border-primary/20 bg-primary/5 p-5 mb-8">
            <h3 className="font-semibold text-primary text-sm mb-3">Personalized Tips</h3>
            <ul className="space-y-2">
              {fb.personalizedTips.map((tip, i) => (
                <li key={i} className="text-sm text-foreground/80 flex gap-2">
                  <span className="text-primary shrink-0">→</span>
                  {tip}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-3">
          <button
            onClick={tryAgain}
            className="px-6 py-3 rounded-xl border border-border text-sm font-medium text-muted hover:text-foreground hover:border-border-light transition-colors"
          >
            Try Again
          </button>
          <button
            onClick={reset}
            className="flex-1 py-3 bg-primary hover:bg-primary-hover text-white font-semibold rounded-xl transition-all"
          >
            New Question
          </button>
        </div>
      </div>
    );
  }

  return null;
}
