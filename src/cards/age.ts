export function isAdult(birthDate: string, appointmentAt: Date): boolean {
  const appointmentOn = appointmentAt.toLocaleDateString('sv-SE', {
    timeZone: 'Europe/Warsaw',
  });
  const [birthDateYear, birthDateMonth, birthDateDay] = birthDate.split('-');
  const adultOn = `${Number(birthDateYear) + 18}-${birthDateMonth}-${birthDateDay}`;

  // TODO: handle Feb 29

  return appointmentOn >= adultOn;
}
