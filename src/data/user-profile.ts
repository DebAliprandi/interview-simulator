import { UserProfile } from '@/types';

export const userProfile: UserProfile = {
  name: 'John Doe',
  school: 'Stanford Graduate School of Business',
  degree: 'MBA',
  graduationYear: 2027,
  workExperience: [
    {
      company: 'Streamline Tech',
      role: 'Product Manager',
      duration: '2023-2025',
      highlights: [
        'Led product discovery/strategy for "Social Listening" feature; launched MVP with 15% DAU increase in 3 months',
        'Used SQL/BigQuery to analyze engagement metrics; identified onboarding churn risk with 8% retention improvement',
        'Authored product roadmaps and PRDs; secured cross-functional stakeholder buy-in via scenario-based modeling',
        'Partnered with consumer insights on user research; synthesized feedback for senior leadership',
      ],
      industry: 'SaaS/Media (B2C)',
    },
    {
      company: 'Apex Strategy Group',
      role: 'Senior Business Analyst',
      duration: '2021-2023',
      highlights: [
        'Built financial models/business cases for Fortune 500 media clients; identified $50M in new revenue via subscription optimization',
        'Designed strategic briefings for C-suite on competitive trends in streaming/entertainment',
        'Analyzed large datasets to assess tech initiative feasibility, balancing short-term costs vs long-term growth',
      ],
      industry: 'Strategy Consulting',
    },
  ],
  skills: [
    'SQL (Advanced)', 'BigQuery', 'Python', 'Tableau',
    'Excel (Financial Modeling)', 'Jira', 'Figma',
    'Product Management', 'Strategy Consulting',
    'User Research', 'Data Analysis', 'Financial Modeling',
  ],
  interests: ['Tech/Media/Entertainment', 'Music Production', 'Youth Mentoring'],
  careerThemes: [
    'Tech + Media/Entertainment intersection',
    'Data-driven product strategy',
    'Consumer-facing products (B2C)',
    'Cross-functional leadership and stakeholder management',
  ],
};

export function profileToPromptContext(profile: UserProfile): string {
  const expSummary = profile.workExperience
    .map(
      (exp) =>
        `- ${exp.role} at ${exp.company} (${exp.duration}, ${exp.industry}): ${exp.highlights.join('; ')}`
    )
    .join('\n');

  return `CANDIDATE PROFILE:
Name: ${profile.name}
Education: ${profile.degree} candidate at ${profile.school} (Class of ${profile.graduationYear})
Work Experience:
${expSummary}
Key Skills: ${profile.skills.join(', ')}
Career Themes: ${profile.careerThemes.join('; ')}`;
}
