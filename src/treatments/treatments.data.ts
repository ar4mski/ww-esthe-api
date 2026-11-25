export interface Treatment {
  slug: string;
  name: string;
  durationMinutes: { min: number; max: number };
  priceGrosze: { min: number; max: number | null };
}

export const treatments: Treatment[] = [
  {
    slug: 'makijaz-permanentny-brwi',
    name: 'Makijaż permanentny brwi',
    durationMinutes: { min: 120, max: 180 },
    priceGrosze: { min: 80000, max: 80000 },
  },
  {
    slug: 'modelowanie-ust',
    name: 'Modelowanie ust',
    durationMinutes: { min: 50, max: 50 },
    priceGrosze: { min: 70000, max: 70000 },
  },
  {
    slug: 'makijaz-permanentny-ust',
    name: 'Makijaż permanentny ust',
    durationMinutes: { min: 120, max: 180 },
    priceGrosze: { min: 80000, max: 80000 },
  },
  {
    slug: 'mezoterapia-mikroiglowa',
    name: 'Mezoterapia igłowa i mikroigłowa',
    durationMinutes: { min: 60, max: 90 },
    priceGrosze: { min: 35000, max: 60000 },
  },
  {
    slug: 'stymulatory-tkankowe',
    name: 'Stymulatory tkankowe',
    durationMinutes: { min: 50, max: 50 },
    priceGrosze: { min: 35000, max: 90000 },
  },
  {
    slug: 'rf-radiofrekwencja',
    name: 'Radiofrekwencja mikroigłowa',
    durationMinutes: { min: 60, max: 90 },
    priceGrosze: { min: 35000, max: 70000 },
  },
  {
    slug: 'laserowe-usuwanie-brwi',
    name: 'Laserowe usuwanie makijażu permanentnego brwi',
    durationMinutes: { min: 15, max: 30 },
    priceGrosze: { min: 20000, max: null }, // "od 200 zł"
  },
];
