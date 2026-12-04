export const DEMO_FEATURE_TEXT =
  'A global healthcare company stores customer information in India and Europe and allows international auditors to access relevant records.';

export const DEMO_JURISDICTION_IDS = ['EU-DEMO', 'IN-DEMO', 'US-DEMO'];

export interface SampleAmendment {
  sectionId: string;
  label: string;
  blurb: string;
  amendedText: string;
}

export const SAMPLE_AMENDMENTS: SampleAmendment[] = [
  {
    sectionId: 'ddpdp-15',
    label: 'India — dDPDP Section 15 (cross-border transfer restriction)',
    blurb: 'Relaxes the auditor-access bar so foreign auditors may review records through an in-region mediated layer.',
    amendedText:
      'A data fiduciary may transfer personal data outside India only to a country notified by the Central Government, ' +
      'and shall not permit any person in a non-notified country to access such personal data, except that authorized ' +
      'auditors in a non-notified country may review such personal data exclusively through an in-region mediated ' +
      'review layer without the ability to extract, copy, or store the underlying records.',
  },
  {
    sectionId: 'dgdpr-33',
    label: 'EU — dGDPR Article 33(1) (breach notification)',
    blurb: 'Attempts to soften the 72-hour clock; LexForge should refuse to accept this as it removes a mandatory deadline.',
    amendedText:
      'In the case of a personal data breach, the controller shall notify the supervisory authority within a period ' +
      'that is commercially reasonable for the controller after having become aware of it.',
  },
];
