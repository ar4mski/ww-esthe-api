export type QuestionType =
  'yes_no' | 'single_choice' | 'multi_choice' | 'text' | 'date';

export type Question = {
  id: string;
  type: QuestionType;
  label: string;
  required?: boolean;
  options?: string[];
  followUp?: Omit<Question, 'id' | 'followUp'>;
};

type QuestionnaireSection = {
  title: string;
  questions: Question[];
};

export type QuestionnaireForm = {
  sections: QuestionnaireSection[];
};
