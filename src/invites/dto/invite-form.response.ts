export type InviteFormResponse = {
  clientFirstName: string;
  treatment: { slug: string; name: string };
  appointmentAt: Date;
};
