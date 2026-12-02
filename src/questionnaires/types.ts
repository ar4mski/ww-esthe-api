// statement = a declaration the client must confirm (e.g. "I have not concealed any health data").
export type QuestionType =
  'yes_no' | 'single_choice' | 'multi_choice' | 'text' | 'date' | 'statement';

export type FollowUpType = 'single_choice' | 'text';

export type Question = {
  id: string;
  type: QuestionType;
  label: string;
  required?: boolean;
  options?: string[];
  // Shown when a yes_no answer is "yes".
  followUp?: Omit<Question, 'id' | 'followUp'> & { type: FollowUpType };
};

type QuestionnaireSection = {
  title: string;
  questions: Question[];
};

export type QuestionnaireForm = {
  sections: QuestionnaireSection[];
};
