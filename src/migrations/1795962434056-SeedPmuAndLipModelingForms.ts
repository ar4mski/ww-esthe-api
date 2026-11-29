import { MigrationInterface, QueryRunner } from 'typeorm';

// First versions of the PMU and lip modeling questionnaires and the consents,
// transcribed from Wiktoria's paper cards (FORMULARZ ŚWIADOMEJ ZGODY.pdf, Karta zabiegowa MODELOWANIE UST).
// Address and PESEL from the paper cards are left out on purpose (data minimisation).
// The personal data consent is a draft — to be reviewed by a lawyer.
// Forms are defined inline (not imported) so this migration always inserts the same data.

const yesNo = (id: string, label: string) => ({
  id,
  type: 'yes_no',
  label,
  required: true,
});
const yesNoWhich = (id: string, label: string, followUpLabel = 'Jakie?') => ({
  ...yesNo(id, label),
  followUp: { type: 'text', label: followUpLabel, required: true },
});
const text = (id: string, label: string, required = false) => ({
  id,
  type: 'text',
  label,
  required,
});
const healthDeclaration = {
  id: 'health_declaration',
  type: 'statement',
  label:
    'Oświadczam, że jestem zdrowa oraz nie zataiłam żadnych danych dotyczących mojego zdrowia.',
  required: true,
};

const pmuClientForm = {
  sections: [
    {
      title: 'Stan zdrowia',
      questions: [
        yesNo('pregnancy_breastfeeding', 'Ciąża i okres karmienia piersią'),
        yesNo('blood_clotting', 'Problemy z krzepliwością krwi, hemofilia'),
        yesNo('diabetes_unstable', 'Cukrzyca nieustabilizowana'),
        yesNo('cancer', 'Choroby nowotworowe'),
        yesNo('epilepsy', 'Epilepsja'),
        yesNo('psoriasis', 'Łuszczyca'),
        yesNo('vitiligo', 'Bielactwo'),
        yesNo('eye_diseases', 'Choroby oczu'),
        yesNo('hypertension_unstable', 'Nadciśnienie nieustabilizowane'),
        yesNo('hiv_hbv_hcv', 'Wirus HIV, HBV, HCV'),
        yesNo('keloids', 'Skłonność do powstawania bliznowców'),
        yesNo('active_herpes', 'Aktywna opryszczka'),
        yesNo('cold_fever', 'Przeziębienie, gorączka'),
        yesNo(
          'botox_fillers_last_month',
          'Botoks, wypełniacze w ciągu ostatniego miesiąca',
        ),
        yesNo(
          'recent_pmu_tattoo',
          'Makijaż permanentny lub tatuaż wykonany w ostatnim czasie',
        ),
        yesNo(
          'blood_thinners',
          'Przyjmowanie leków rozrzedzających krew (np. aspiryna, Acard)',
        ),
        yesNo(
          'retinoids_6_months',
          'Przyjmowanie retinoidów w ciągu ostatniego pół roku',
        ),
        yesNo(
          'steroids_6_months',
          'Przyjmowanie leków sterydowych w ciągu ostatniego pół roku',
        ),
        yesNo('antidepressants', 'Przyjmowanie antydepresantów'),
        yesNo('antibiotics', 'Aktualne przyjmowanie antybiotyków'),
        yesNo('chemotherapy', 'Przeprowadzana chemioterapia'),
        yesNo(
          'alcohol_drugs_24h',
          'Alkohol lub narkotyki w ciągu ostatnich 24 godzin',
        ),
        yesNoWhich('allergies', 'Alergie'),
      ],
    },
    {
      title: 'Dodatkowe informacje',
      questions: [
        text(
          'other_diseases',
          'Czy występują u Pani inne choroby niewymienione wyżej?',
        ),
        yesNoWhich('regular_medications', 'Czy przyjmuje Pani leki na stałe?'),
      ],
    },
    { title: 'Oświadczenie', questions: [healthDeclaration] },
  ],
};

const pmuProcedureForm = {
  sections: [
    {
      title: 'Przebieg zabiegu',
      questions: [
        text('pigment_color', 'Zastosowany kolor pigmentu', true),
        text('notes', 'Uwagi'),
      ],
    },
  ],
};

const lipModelingClientForm = {
  sections: [
    {
      title: 'Choroby ogólne',
      questions: [
        yesNoWhich('chronic_diseases', 'Czy choruje Pani przewlekle?'),
        yesNo('hypertension', 'Nadciśnienie tętnicze'),
        yesNo('heart_diseases', 'Choroby serca'),
        {
          ...yesNo('diabetes', 'Cukrzyca'),
          followUp: {
            type: 'single_choice',
            label: 'Jaka?',
            options: ['wyrównana', 'niewyrównana'],
            required: true,
          },
        },
        yesNo('thyroid_diseases', 'Choroby tarczycy'),
        yesNo('autoimmune_diseases', 'Choroby autoimmunologiczne'),
        yesNo('neurological_diseases', 'Choroby neurologiczne (np. padaczka)'),
        {
          ...yesNo('cancer', 'Choroby nowotworowe'),
          followUp: {
            type: 'single_choice',
            label: 'Kiedy?',
            options: ['obecnie', 'w przeszłości'],
            required: true,
          },
        },
        yesNo('keloids', 'Skłonność do bliznowców (keloidów)'),
        yesNo('bruising', 'Skłonność do siniaków'),
        yesNoWhich('herpes', 'Opryszczka', 'Jak często nawraca?'),
        yesNo('skin_lesions_infections', 'Aktualne zmiany skórne lub infekcje'),
        yesNo('skin_diseases', 'Choroby skóry (np. AZS, łuszczyca)'),
      ],
    },
    {
      title: 'Leki, alergie i styl życia',
      questions: [
        yesNoWhich('regular_medications', 'Czy przyjmuje Pani leki na stałe?'),
        yesNo(
          'blood_thinners',
          'Leki przeciwzakrzepowe lub rozrzedzające krew',
        ),
        yesNo('steroids', 'Sterydy'),
        yesNo('supplements', 'Suplementy (np. witamina E, omega-3)'),
        yesNoWhich('allergies', 'Alergie (leki, pokarmy, inne)'),
        yesNo('anaphylaxis', 'Reakcje anafilaktyczne w przeszłości'),
        yesNo('lidocaine_allergy', 'Uczulenie na lidokainę'),
        yesNo('smoking', 'Palenie papierosów'),
        yesNo('alcohol', 'Spożywanie alkoholu'),
        yesNo('stress_bruxism', 'Skłonność do stresu lub bruksizm'),
        yesNo('pregnancy', 'Ciąża'),
        yesNo('breastfeeding', 'Karmienie piersią'),
        { ...yesNo('menstruation', 'Menstruacja'), required: false },
      ],
    },
    {
      title: 'Historia zabiegów estetycznych',
      questions: [
        yesNoWhich(
          'previous_lip_augmentation',
          'Czy wykonywano wcześniej zabiegi powiększania ust?',
          'Kiedy i jakim preparatem?',
        ),
        yesNo(
          'other_face_treatments',
          'Inne zabiegi w obrębie twarzy (botoks, wypełniacze, nici)',
        ),
        yesNoWhich(
          'previous_complications',
          'Powikłania po wcześniejszych zabiegach',
        ),
      ],
    },
    {
      title: 'Przeciwwskazania',
      questions: [
        {
          id: 'contraindications',
          type: 'multi_choice',
          label: 'Zaznacz, jeśli dotyczy',
          required: false,
          options: [
            'aktywna opryszczka',
            'infekcja lub stan zapalny',
            'ciąża lub karmienie',
            'choroba nowotworowa w trakcie leczenia',
            'nieuregulowana cukrzyca',
            'zaburzenia krzepnięcia',
            'alergia na składniki preparatu',
          ],
        },
        text('other_contraindications', 'Inne przeciwwskazania'),
      ],
    },
    { title: 'Oświadczenie', questions: [healthDeclaration] },
  ],
};

const lipModelingProcedureForm = {
  sections: [
    {
      title: 'Plan zabiegu',
      questions: [
        text('expectations', 'Oczekiwania klientki'),
        text('technique', 'Proponowana technika'),
        text('area', 'Obszar zabiegowy'),
      ],
    },
    {
      title: 'Preparat',
      questions: [
        text('product_name', 'Nazwa preparatu', true),
        text('batch_number', 'Numer serii'),
        {
          id: 'expiry_date',
          type: 'date',
          label: 'Data ważności',
          required: false,
        },
        text('amount', 'Ilość podanego preparatu', true),
        text('notes', 'Uwagi'),
      ],
    },
  ],
};

const consentTypes = [
  {
    code: 'treatment-pmu',
    name: 'Zgoda na zabieg makijażu permanentnego',
    required: true,
    questionnaire: 'pmu',
    sortOrder: 1,
  },
  {
    code: 'treatment-lip-modeling',
    name: 'Świadoma zgoda na zabieg modelowania ust',
    required: true,
    questionnaire: 'lip-modeling',
    sortOrder: 1,
  },
  {
    code: 'personal-data',
    name: 'Zgoda na przetwarzanie danych osobowych',
    required: true,
    questionnaire: null,
    sortOrder: 2,
  },
  {
    code: 'photos-docs',
    name: 'Zgoda na dokumentację fotograficzną',
    required: false,
    questionnaire: null,
    sortOrder: 3,
  },
  {
    code: 'photos-marketing',
    name: 'Zgoda na wykorzystanie zdjęć w celach marketingowych',
    required: false,
    questionnaire: null,
    sortOrder: 4,
  },
];

const consentTexts: Record<string, string> = {
  'treatment-pmu':
    'Zobowiązuję się do przestrzegania zaleceń pozabiegowych oraz potwierdzam, że zostałam poinformowana o sposobie wykonywania zabiegu, pielęgnacji i możliwych powikłaniach, i wyrażam zgodę na wykonanie zabiegu. Makijaż zostanie wykonany zgodnie z ustalonym i zaakceptowanym wcześniej rysunkiem wstępnym.',
  'treatment-lip-modeling': [
    'Oświadczam, że:',
    '- zostałam szczegółowo poinformowana o charakterze zabiegu, jego przebiegu oraz możliwych powikłaniach, takich jak: obrzęk, zaczerwienienie, siniaki, asymetria, grudki, infekcja, reakcje alergiczne, martwica tkanek (rzadko),',
    '- miałam możliwość zadawania pytań i uzyskałam satysfakcjonujące odpowiedzi,',
    '- poinformowałam o stanie zdrowia zgodnie z prawdą,',
    '- przyjmuję do wiadomości, że efekt zabiegu jest czasowy i indywidualny,',
    '- zobowiązuję się do przestrzegania zaleceń pozabiegowych,',
    '- wyrażam świadomą i dobrowolną zgodę na wykonanie zabiegu.',
  ].join('\n'),
  'personal-data':
    'Wyrażam zgodę na przetwarzanie moich danych osobowych, w tym danych o stanie zdrowia podanych w tej karcie, przez Wiktoria Warylak Esthe (ul. Racławicka 1/4, 70-811 Szczecin) w celu kwalifikacji do zabiegu, jego bezpiecznego wykonania i prowadzenia dokumentacji zabiegowej. Podanie danych jest dobrowolne, ale niezbędne do wykonania zabiegu. Mam prawo dostępu do swoich danych, ich sprostowania, usunięcia i ograniczenia przetwarzania, a także prawo do wycofania zgody w dowolnym momencie (bez wpływu na zgodność z prawem przetwarzania przed jej wycofaniem) oraz prawo wniesienia skargi do Prezesa UODO. Szczegóły w polityce prywatności na warylakesthe.pl.',
  'photos-docs':
    'Wyrażam zgodę na wykonanie dokumentacji fotograficznej przed zabiegiem i po nim.',
  'photos-marketing':
    'Wyrażam zgodę na wykorzystanie zdjęć przed zabiegiem i po nim w celach marketingowych (strona internetowa, media społecznościowe).',
};

export class SeedPmuAndLipModelingForms1795962434056 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    const versions = [
      ['pmu', pmuClientForm, pmuProcedureForm],
      ['lip-modeling', lipModelingClientForm, lipModelingProcedureForm],
    ] as const;

    for (const [slug, clientForm, procedureForm] of versions) {
      // $1, $2… are query parameters: the driver sends values separately, so quotes in the text cannot break the SQL.
      await queryRunner.query(
        /* sql */ `
          INSERT INTO
            questionnaire_versions (
              questionnaire_id,
              version,
              client_form,
              procedure_form
            )
          SELECT
            id,
            1,
            $2::jsonb,
            $3::jsonb
          FROM
            questionnaires
          WHERE
            slug = $1
        `,
        [slug, JSON.stringify(clientForm), JSON.stringify(procedureForm)],
      );
    }

    for (const consent of consentTypes) {
      await queryRunner.query(
        /* sql */ `
          INSERT INTO
            consent_types (
              code,
              name,
              required,
              questionnaire_id,
              sort_order
            )
          VALUES
            (
              $1,
              $2,
              $3,
              (
                SELECT
                  id
                FROM
                  questionnaires
                WHERE
                  slug = $4
              ),
              $5
            )
        `,
        [
          consent.code,
          consent.name,
          consent.required,
          consent.questionnaire,
          consent.sortOrder,
        ],
      );
      await queryRunner.query(
        /* sql */ `
          INSERT INTO
            consent_versions (consent_type_id, version, content)
          SELECT
            id,
            1,
            $2
          FROM
            consent_types
          WHERE
            code = $1
        `,
        [consent.code, consentTexts[consent.code]],
      );
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const codes = consentTypes.map((consent) => consent.code);

    await queryRunner.query(
      /* sql */ `
        DELETE FROM consent_versions
        WHERE
          consent_type_id IN (
            SELECT
              id
            FROM
              consent_types
            WHERE
              code = ANY ($1)
          )
      `,
      [codes],
    );
    await queryRunner.query(
      /* sql */ `
        DELETE FROM consent_types
        WHERE
          code = ANY ($1)
      `,
      [codes],
    );
    await queryRunner.query(/* sql */ `
      DELETE FROM questionnaire_versions
      WHERE
        version = 1
        AND questionnaire_id IN (
          SELECT
            id
          FROM
            questionnaires
          WHERE
            slug IN ('pmu', 'lip-modeling')
        )
    `);
  }
}
