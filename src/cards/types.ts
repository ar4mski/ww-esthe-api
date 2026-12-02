// One answer, keyed by question id from the questionnaire version's client_form.
// value: boolean (yes_no, statement), string (single_choice, text, date), string[] (multi_choice).
// followUp: the "if yes, which?" detail.
export type Answer = {
  value: boolean | string | string[];
  followUp?: string;
};

export type FormAnswers = Record<string, Answer>;
