/* Hb Electrophoresis Result (L.M.S > LIMS Result Processing > Hb Electrophoresis Result) */
const PAGE = {
  eyebrow: 'BBS HEALTH MATRIX · L.M.S · LIMS RESULT PROCESSING',
  title: 'Hb Electrophoresis Result',
}

const ECG = 'M0 26h60l10-16 12 32 12-38 10 22h96'

/* Small wave icon for the card head */
const WAVE = 'M2 12c2.5 0 2.5-6 5-6s2.5 12 5 12 2.5-12 5-12 2.5 6 5 6'

const FORM = {
  title: 'Hb Electrophoresis / Hemoglobinopathy',
  sample: 'Sample & Run',
  sampleSub: 'LAB NO · MACHINE · METHOD',
  badge: 'Hb',
  labNo: 'LAB No',
  labNoHint: 'Enter LAB No',
  machine: 'Machine / Platform',
  machineHint: 'e.g. Capillarys 2 / HPLC',
  method: 'Method',
  methodHint: 'e.g. Capillary electrophoresis',
  columns: ['Fraction', 'Machine Result', 'Final Result', 'Unit', 'Reference Range'],
  interpretation: 'Pattern / Interpretation / Impression / Recommendation',
  count: '{n} FRACTIONS',
  machineShort: 'Machine',
  refShort: 'Ref',
  totalTitle: 'Fraction Total',
  total: 'Total {n} %',
  totalEmpty: 'Enter the final results to see the total.',
  totalWarn: 'Total should be 100 %.',
}

/* Hb fractions (machine = value from the analyzer, ref = reference range; empty like the old site)
   tone = colour of the badge and of its part in the total bar, short = text in the badge */
const FRACTIONS = [
  { code: 'hba', name: 'HbA', short: 'A', tone: 'coral', machine: '', unit: '%', ref: '' },
  { code: 'hba2', name: 'HbA2', short: 'A2', tone: 'violet', machine: '', unit: '%', ref: '' },
  { code: 'hbf', name: 'HbF', short: 'F', tone: 'amber', machine: '', unit: '%', ref: '' },
  { code: 'hbs', name: 'HbS', short: 'S', tone: 'pink', machine: '', unit: '%', ref: '' },
  { code: 'hbc', name: 'HbC', short: 'C', tone: 'green', machine: '', unit: '%', ref: '' },
]

export { PAGE, ECG, WAVE, FORM, FRACTIONS } 