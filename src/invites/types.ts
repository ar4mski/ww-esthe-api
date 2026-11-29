export type InviteFormResponse = {
  clientFirstName: string;
  treatment: { slug: string; name: string };
  appointmentAt: Date;
  // Returning client (birth date on file) must confirm it before seeing the form.
  // The birth date itself is never returned.
  requiresVerification: boolean;
};

export enum VisitType {
  Initial = 'initial',
  Refresh = 'refresh',
}
