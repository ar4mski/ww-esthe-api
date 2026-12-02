import { QuestionnaireForm } from '../questionnaires/types';

type FormConsent = {
  id: number;
  code: string;
  name: string;
  content: string;
  required: boolean;
};

export type InviteFormResponse = {
  clientFirstName: string;
  treatment: { slug: string; name: string };
  appointmentAt: Date;
  // Returning client (birth date on file) must confirm it before seeing the form.
  // The birth date itself is never returned.
  requiresVerification: boolean;
  questionnaire: {
    id: number;
    sections: QuestionnaireForm['sections'];
  };
  consents: FormConsent[];
};

export enum VisitType {
  Initial = 'initial',
  Refresh = 'refresh',
}
