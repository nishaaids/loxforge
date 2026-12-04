import type { Jurisdiction, StatuteSection } from './types';

export const SYNTHETIC_CORPUS_NOTICE =
  'SYNTHETIC DEMO CORPUS — Every provision below is fictional illustrative text written for this prototype. ' +
  'Act names, section numbers and wording are modeled on common regulatory themes but are NOT actual law.';

export const JURISDICTIONS: Jurisdiction[] = [
  {
    id: 'EU-DEMO',
    name: 'European Union',
    shortName: 'EU',
    region: 'Europe',
    actName: 'Demo General Data Protection Regulation (dGDPR)',
    syntheticNote: 'Fictional act modeled on EU-style data protection themes. Not actual law.',
  },
  {
    id: 'IN-DEMO',
    name: 'India',
    shortName: 'IN',
    region: 'South Asia',
    actName: 'Demo Digital Personal Data Protection Act (dDPDP)',
    syntheticNote: 'Fictional act modeled on Indian data-protection themes. Not actual law.',
  },
  {
    id: 'US-DEMO',
    name: 'United States',
    shortName: 'US',
    region: 'North America',
    actName: 'Demo Federal Health Information Act (dHIPAA)',
    syntheticNote: 'Fictional act modeled on US health-information themes. Not actual law.',
  },
  {
    id: 'SG-DEMO',
    name: 'Singapore',
    shortName: 'SG',
    region: 'Southeast Asia',
    actName: 'Demo Personal Data Protection Act (dPDPA)',
    syntheticNote: 'Fictional act modeled on Singapore data-protection themes. Not actual law.',
  },
];

export const CORPUS: StatuteSection[] = [
  {
    id: 'dgdpr-5',
    jurisdictionId: 'EU-DEMO',
    act: 'dGDPR',
    sectionNo: 'Article 5(1)(b)',
    heading: 'Purpose limitation',
    text:
      'Personal data shall be collected for specified, explicit and legitimate purposes and shall not be further ' +
      'processed in a manner incompatible with those purposes.',
    triggers: ['purpose', 'processing', 'collect', 'data'],
    origin: 'corpus',
  },
  {
    id: 'dgdpr-17',
    jurisdictionId: 'EU-DEMO',
    act: 'dGDPR',
    sectionNo: 'Article 17(1)',
    heading: 'Right to erasure',
    text:
      'The data subject shall have the right to obtain from the controller the erasure of personal data concerning ' +
      'him or her without undue delay, and the controller shall have the obligation to erase personal data without ' +
      'undue delay where a ground for erasure applies.',
    triggers: ['erasure', 'delete', 'deletion', 'remove', 'data subject', 'rights'],
    origin: 'corpus',
  },
  {
    id: 'dgdpr-28',
    jurisdictionId: 'EU-DEMO',
    act: 'dGDPR',
    sectionNo: 'Article 28',
    heading: 'Processor engagements',
    text:
      'A controller shall engage only processors providing sufficient guarantees to implement appropriate technical ' +
      'and organisational measures, and processing by a processor shall be governed by a binding written contract.',
    triggers: ['processor', 'third party', 'vendor', 'auditor', 'contract', 'service provider'],
    origin: 'corpus',
  },
  {
    id: 'dgdpr-32',
    jurisdictionId: 'EU-DEMO',
    act: 'dGDPR',
    sectionNo: 'Article 32',
    heading: 'Security of processing',
    text:
      'The controller and the processor shall implement appropriate technical and organisational measures to ensure ' +
      'a level of security appropriate to the risk, including encryption of personal data and measures for ensuring ' +
      'ongoing confidentiality, integrity, availability and resilience of processing systems.',
    triggers: ['encryption', 'security', 'access control', 'resilience', 'protect'],
    origin: 'corpus',
  },
  {
    id: 'dgdpr-33',
    jurisdictionId: 'EU-DEMO',
    act: 'dGDPR',
    sectionNo: 'Article 33(1)',
    heading: 'Breach notification to the supervisory authority',
    text:
      'In the case of a personal data breach, the controller shall notify the supervisory authority without undue ' +
      'delay and, where feasible, not later than 72 hours after having become aware of it.',
    triggers: ['breach', 'incident', 'notification', 'notify'],
    origin: 'corpus',
  },
  {
    id: 'dgdpr-44',
    jurisdictionId: 'EU-DEMO',
    act: 'dGDPR',
    sectionNo: 'Article 44',
    heading: 'General principle for transfers',
    text:
      'Personal data may only be transferred to a third country if the provisions of this Chapter are complied with; ' +
      'all provisions in this Chapter shall be applied to ensure that the level of protection guaranteed by this ' +
      'Regulation is not undermined.',
    triggers: ['transfer', 'cross-border', 'international', 'store', 'global', 'auditor'],
    origin: 'corpus',
  },
  {
    id: 'dgdpr-46',
    jurisdictionId: 'EU-DEMO',
    act: 'dGDPR',
    sectionNo: 'Article 46',
    heading: 'Transfers subject to appropriate safeguards',
    text:
      'In the absence of an adequacy decision, a controller may transfer personal data to a third country only if the ' +
      'controller has provided appropriate safeguards, and on condition that enforceable data subject rights and ' +
      'effective legal remedies are available.',
    triggers: ['transfer', 'safeguards', 'cross-border', 'auditor', 'international', 'access'],
    origin: 'corpus',
  },
  {
    id: 'ddpdp-15',
    jurisdictionId: 'IN-DEMO',
    act: 'dDPDP',
    sectionNo: 'Section 15',
    heading: 'Cross-border transfer restriction',
    text:
      'A data fiduciary may transfer personal data outside India only to a country notified by the Central ' +
      'Government, and shall not permit any person in a non-notified country to access such personal data, ' +
      'including for audit or support purposes.',
    triggers: ['transfer', 'cross-border', 'international', 'auditor', 'access', 'global'],
    origin: 'corpus',
  },
  {
    id: 'ddpdp-16',
    jurisdictionId: 'IN-DEMO',
    act: 'dDPDP',
    sectionNo: 'Section 16',
    heading: 'Localisation of critical personal data',
    text:
      'Critical personal data, as may be notified by the Central Government, shall be processed and stored ' +
      'exclusively within the territory of India and shall not be transferred outside India, except for a critical ' +
      'process expressly permitted by the Central Government.',
    triggers: ['store', 'storage', 'localization', 'localisation', 'india', 'critical', 'data'],
    origin: 'corpus',
  },
  {
    id: 'ddpdp-8',
    jurisdictionId: 'IN-DEMO',
    act: 'dDPDP',
    sectionNo: 'Section 8(5)',
    heading: 'Reasonable security safeguards',
    text:
      'The data fiduciary shall take reasonable security safeguards to prevent personal data breach, including the ' +
      'use of encryption, pseudonymisation and access control mechanisms appropriate to the sensitivity of the ' +
      'personal data.',
    triggers: ['encryption', 'security', 'access control', 'protect', 'safeguard'],
    origin: 'corpus',
  },
  {
    id: 'ddpdp-18',
    jurisdictionId: 'IN-DEMO',
    act: 'dDPDP',
    sectionNo: 'Section 18(1)',
    heading: 'Breach notification duty',
    text:
      'Where a personal data breach occurs, the data fiduciary shall notify the Data Protection Board and each ' +
      'affected data principal without delay and in any event within seventy-two hours of becoming aware of the ' +
      'breach.',
    triggers: ['breach', 'incident', 'notification', 'notify'],
    origin: 'corpus',
  },
  {
    id: 'ddpdp-12',
    jurisdictionId: 'IN-DEMO',
    act: 'dDPDP',
    sectionNo: 'Section 12',
    heading: 'Right to erasure',
    text:
      'A data principal shall have the right to erasure of personal data upon withdrawal of consent or where the ' +
      'purpose of processing is no longer served, and the data fiduciary shall erase such personal data unless ' +
      'retention is necessary for compliance with any law for the time being in force.',
    triggers: ['erasure', 'delete', 'deletion', 'withdraw', 'consent', 'rights'],
    origin: 'corpus',
  },
  {
    id: 'ddpdp-10',
    jurisdictionId: 'IN-DEMO',
    act: 'dDPDP',
    sectionNo: 'Section 10(2)',
    heading: 'Audit record retention',
    text:
      'Every significant data fiduciary shall retain records of processing activities and audits for a period of ' +
      'seven years, and such records shall be made available to the Board on demand.',
    triggers: ['audit', 'auditor', 'records', 'retention', 'compliance'],
    origin: 'corpus',
  },
  {
    id: 'dhipaa-312a',
    jurisdictionId: 'US-DEMO',
    act: 'dHIPAA',
    sectionNo: 'Section 164.312(a)(1)',
    heading: 'Access control and authorized auditors',
    text:
      'A covered entity shall implement technical policies and procedures that allow access only to those persons or ' +
      'software programs that have been granted access rights, and shall permit designated members of its workforce ' +
      'and authorized international auditors to access electronic protected health information for compliance review.',
    triggers: ['auditor', 'access', 'audit', 'international', 'records', 'review'],
    origin: 'corpus',
  },
  {
    id: 'dhipaa-312b',
    jurisdictionId: 'US-DEMO',
    act: 'dHIPAA',
    sectionNo: 'Section 164.312(b)',
    heading: 'Audit controls',
    text:
      'A covered entity shall implement hardware, software, or procedural mechanisms that record and examine ' +
      'activity in information systems containing electronic protected health information.',
    triggers: ['audit', 'logging', 'records', 'activity'],
    origin: 'corpus',
  },
  {
    id: 'dhipaa-312e',
    jurisdictionId: 'US-DEMO',
    act: 'dHIPAA',
    sectionNo: 'Section 164.312(a)(2)(iv)',
    heading: 'Encryption requirement',
    text:
      'A covered entity shall implement a mechanism to encrypt and decrypt electronic protected health information ' +
      'at rest and in transit wherever technically feasible.',
    triggers: ['encryption', 'encrypt', 'security', 'protect'],
    origin: 'corpus',
  },
  {
    id: 'dhipaa-408',
    jurisdictionId: 'US-DEMO',
    act: 'dHIPAA',
    sectionNo: 'Section 164.408',
    heading: 'Breach notification timeline',
    text:
      'A covered entity shall notify each affected individual and the Secretary without unreasonable delay and in no ' +
      'case later than 60 calendar days after discovery of a breach of unsecured protected health information.',
    triggers: ['breach', 'incident', 'notification', 'notify'],
    origin: 'corpus',
  },
  {
    id: 'dhipaa-502b',
    jurisdictionId: 'US-DEMO',
    act: 'dHIPAA',
    sectionNo: 'Section 164.502(b)',
    heading: 'Minimum necessary standard',
    text:
      'A covered entity shall make reasonable efforts to limit protected health information to the minimum necessary ' +
      'to accomplish the intended purpose of the use, disclosure, or request.',
    triggers: ['minimum', 'limit', 'access', 'disclosure', 'auditor'],
    origin: 'corpus',
  },
  {
    id: 'dpdpa-26',
    jurisdictionId: 'SG-DEMO',
    act: 'dPDPA',
    sectionNo: 'Section 26',
    heading: 'Transfer limitation',
    text:
      'An organisation shall not transfer personal data to a country or territory outside Singapore unless the ' +
      'organisation is satisfied that the recipient is bound by legally enforceable obligations to provide a ' +
      'standard of protection at least comparable to that under this Act.',
    triggers: ['transfer', 'cross-border', 'international', 'comparable'],
    origin: 'corpus',
  },
  {
    id: 'dpdpa-24',
    jurisdictionId: 'SG-DEMO',
    act: 'dPDPA',
    sectionNo: 'Section 24',
    heading: 'Protection of personal data',
    text:
      'An organisation shall make reasonable security arrangements to protect personal data in its possession or ' +
      'under its control, including access control and encryption, in order to prevent unauthorised access, ' +
      'collection, use, disclosure, copying, modification or disposal.',
    triggers: ['security', 'encryption', 'access control', 'protect'],
    origin: 'corpus',
  },
  {
    id: 'dpdpa-26b',
    jurisdictionId: 'SG-DEMO',
    act: 'dPDPA',
    sectionNo: 'Section 26C',
    heading: 'Data breach notification',
    text:
      'An organisation shall notify the Commission and affected individuals of a data breach as soon as practicable, ' +
      'and in any case within thirty calendar days after the assessment that a notifiable breach has occurred.',
    triggers: ['breach', 'incident', 'notification', 'notify'],
    origin: 'corpus',
  },
  {
    id: 'dpdpa-25',
    jurisdictionId: 'SG-DEMO',
    act: 'dPDPA',
    sectionNo: 'Section 25',
    heading: 'Retention limitation',
    text:
      'An organisation shall cease retention of personal data as soon as the purpose is no longer served and ' +
      'retention is no longer necessary for legal or business purposes.',
    triggers: ['retention', 'retain', 'delete', 'erasure', 'cease'],
    origin: 'corpus',
  },
];

export function corpusFor(jurisdictionIds: string[]): StatuteSection[] {
  return CORPUS.filter((s) => jurisdictionIds.includes(s.jurisdictionId));
}

export function findSection(id: string): StatuteSection | undefined {
  return CORPUS.find((s) => s.id === id);
}
