export type Domain = 'cloud' | 'security' | 'technology' | 'billing'
export type Question = {
  id: string; domain: Domain; type: 'single' | 'multiple'; prompt: string;
  options: { id: string; text: string }[]; answer: string[]; explanation: string;
  concept: string; whyOthers?: string;
}
export type Attempt = { questionId: string; selected: string[]; correct: boolean; answeredAt: string }