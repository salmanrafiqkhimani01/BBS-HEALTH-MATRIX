const PAGE = {
  eyebrow: 'E.H.I.M.S · RADIOLOGY · REPORT TEMPLATES',
  title: 'Reporting Template Record',
}

/* Counts of saved templates */
const COUNTERS = [
  { key: 'templates', label: 'TEMPLATES' },
  { key: 'heads', label: 'HEADS' },
  { key: 'services', label: 'SERVICES' },
]

const FORM_TITLE = 'Report Template Registration'

/* Select Head list is empty on the old site (only the placeholder) */
const HEAD = {
  label: 'Select Head / Modality',
  placeholder: '-- Select Head --',
  options: [],
}

/* Services can be picked without a head (as on the old site) */
const SERVICE = {
  label: 'Select Service',
  placeholder: '-- Select Service --',
  options: ['Consultation/FollowUp'],
}

/* Template Name fills with the picked service name and can be changed */
const TEMPLATE_NAME = {
  label: 'Template Name',
  placeholder: '-- Select Service --',
}

const BUTTONS = {
  save: 'Save',
  reset: 'Reset',
}

const DIALOG_TEXT = {
  successTitle: 'Success',
  successMsg: 'Template Saved Successfully!',
  requiredTitle: 'Required',
  requiredMsg: 'Please select a service and enter the template name.',
  ok: 'OK',
}

const TOAST = {
  reset: 'Form reset',
}

/* Templates already saved (sample) */
const TEMPLATES = [
  { id: 1, head: '', service: 'Consultation/FollowUp', name: 'Consultation/FollowUp' },
]

const ICONS = {
  ecg: 'M0 26h60l10-16 12 32 12-38 10 22h96',
  template: ['M6 3h9l4 4v14H6z', 'M14 3v5h5', 'M9 12h7', 'M9 16h5'],
  chevDown: ['M6 9l6 6 6-6'],
  save: ['M5 3h11l3 3v15H5z', 'M8 3v6h8V3', 'M8 21v-7h8v7'],
  reset: ['M3 12a9 9 0 1 0 3-6.7L3 8', 'M3 3v5h5'],
  check: ['M5 12l5 5L20 7'],
}

export { PAGE, COUNTERS, FORM_TITLE, HEAD, SERVICE, TEMPLATE_NAME, BUTTONS, DIALOG_TEXT, TOAST, TEMPLATES, ICONS }