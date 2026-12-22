const PAGE = {
  eyebrow: 'E.H.I.M.S · O.P.D · E.M.R REGISTRATION - O.P.D',
  title: 'Medical Record',
}

/* base = count already in the system; new saves on this page are added on top */
const COUNTERS = [
  { key: 'today', label: 'TODAY', base: 12 },
  { key: 'month', label: 'THIS MONTH', base: 1728 },
  { key: 'year', label: 'THIS YEAR', base: 16175 },
]

const FORM_TEXT = {
  title: 'Patient Information',
  editing: 'Editing:',
  saveUpdate: 'Save | Update',
  clear: 'Clear',
  chooseFile: 'Choose File',
  noFile: 'No file chosen',
  search: 'Search...',
  noMatch: 'No results found',
  searchMr: 'Search M.R.No',
  searchDisease: 'Search Disease',
  requiredNote: 'required',
}

const PREFIXES = ['Mr.', 'Mrs.', 'Miss', 'Master', 'Dr.', 'Prof.']
const RELATIONS = ['S/O', 'D/O', 'W/O', 'F/O']
const GENDERS = ['Male', 'Female', 'Transgender']
const MARITAL_STATUS = ['Single', 'Married', 'Divorced', 'Widowed']
const AGE_UNITS = ['Years', 'Months', 'Days']
const RELIGIONS = ['Islam', 'Christianity', 'Hinduism', 'Sikhism', 'Buddhism', 'Parsi/Zoroastrian']
const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']
const NATIONALITIES = ['Pakistani', 'Asian', 'North American', 'South American', 'European', 'Australian']

/* Same as the old site list (duplicates kept) */
const PROVINCES = ['Sindh', 'Sindh', 'Punjab', 'Punjab', 'KPK', 'KPK']

/* From City Setup (Region) */
const CITIES = [
  { name: 'AGRA', province: 'Sindh' },
  { name: 'BAHARO', province: 'Sindh' },
  { name: 'FAKEER ABAD STATION GAMBAT', province: 'Sindh' },
  { name: 'KHUHRA', province: 'Sindh' },
  { name: 'KOTBANGILOW', province: 'Sindh' },
  { name: 'KUMB', province: 'Sindh' },
  { name: 'LARKHANA', province: 'Sindh' },
  { name: 'RAZIDERO', province: 'Sindh' },
  { name: 'SUKKUR', province: 'Sindh' },
]

/* From District Setup (Region) */
const DISTRICTS = [
  { name: 'Abbottabad District', city: 'AGRA' },
  { name: 'KHAIRPUR MIRS', city: 'AGRA' },
  { name: 'Lahore District', city: 'BAHARO' },
  { name: 'Mardan District', city: 'FAKEER ABAD STATION GAMBAT' },
  { name: 'KHAIRPUR MIRS', city: 'KHUHRA' },
  { name: 'Peshawar District', city: 'KOTBANGILOW' },
  { name: 'KHAIRPUR MIRS', city: 'KUMB' },
  { name: 'Hyderabad District', city: 'LARKHANA' },
  { name: 'Faisalabad District', city: 'RAZIDERO' },
  { name: 'Karachi Central', city: 'SUKKUR' },
  { name: 'Karachi East', city: 'SUKKUR' },
  { name: 'SUKKUR', city: 'SUKKUR' },
]

/* From Disease Management */
const DISEASES = [
  'Hepatitis', 'Fever', 'Dengue Fever', 'Malaria', 'Typhoid Fever', 'Tuberculosis', 'Hepatitis B', 'Hepatitis C',
  'Diarrhea', 'Gastroenteritis', 'Pneumonia', 'Asthma', 'Diabetes Mellitus', 'Hypertension', 'Ischemic Heart Disease',
  'Stroke', 'Chronic Kidney Disease', 'Urinary Tract Infection', 'Upper Respiratory Tract Infection',
  'Lower Respiratory Tract Infection', 'Skin Infection', 'Anemia', 'Arthritis', 'Migraine', 'Gastritis',
  'Peptic Ulcer Disease', 'COVID-19', 'Measles', 'Cholera', 'Influenza', 'Common Cold', 'Sinusitis', 'Tonsillitis',
  'Bronchitis', 'Appendicitis', 'Gallstones', 'Kidney Stones', 'Constipation', 'Hemorrhoids', 'Food Poisoning',
  'Allergic Rhinitis', 'Conjunctivitis', 'Ear Infection', 'Dental Infection', 'Back Pain', 'Joint Pain', 'Obesity',
  'Thyroid Disorder', 'Depression', 'Anxiety', 'Other',
].map((name, i) => ({ id: i + 1, name }))

/*
  Field types:
  text / number / tel / email = normal input
  select = normal dropdown, combo = dropdown with search box
  lookup = input with a search button that opens a popup (modal: 'mr' or 'disease')
  file = Choose File box, empty = blank grid cell
  pair = two fields sharing one grid cell (small + wide)
*/
const ROWS = [
  [
    { name: 'mrNo', label: 'Medical Record No', type: 'lookup', modal: 'mr', required: true, auto: true },
    { name: 'oldMrNo', label: 'Old MR No', type: 'text' },
    { name: 'image', label: 'Upload Image', type: 'file' },
    { name: 'blank1', type: 'empty' },
  ],
  [
    {
      name: 'pairName',
      type: 'pair',
      fields: [
        { name: 'prefix', label: 'Prefix', type: 'combo', options: PREFIXES },
        { name: 'patientName', label: 'Patient Name', type: 'text', required: true },
      ],
    },
    {
      name: 'pairRelation',
      type: 'pair',
      fields: [
        { name: 'relation', label: 'Relation', type: 'select', options: RELATIONS },
        { name: 'relationName', label: 'Relation Name', type: 'text' },
      ],
    },
  ],
  [
    { name: 'gender', label: 'Gender', type: 'select', options: GENDERS, required: true },
    { name: 'maritalStatus', label: 'Marital Status', type: 'select', options: MARITAL_STATUS },
    { name: 'occupation', label: 'Occupation', type: 'text' },
    { name: 'disease', label: 'Disease', type: 'lookup', modal: 'disease' },
  ],
  [
    { name: 'age', label: 'Age', type: 'number' },
    { name: 'ageUnit', label: 'UNIT', type: 'select', options: AGE_UNITS },
    { name: 'religion', label: 'Religion', type: 'combo', options: RELIGIONS },
    { name: 'cnic', label: 'CNIC', type: 'text' },
  ],
  [
    { name: 'phone', label: 'Phone No', type: 'tel' },
    { name: 'email', label: 'Email', type: 'email' },
    { name: 'bloodGroup', label: 'Blood Group', type: 'combo', options: BLOOD_GROUPS, placeholder: 'Select Blood Group' },
    { name: 'nationality', label: 'Nationality', type: 'combo', options: NATIONALITIES },
  ],
  [
    { name: 'province', label: 'Province', type: 'combo', options: PROVINCES, placeholder: 'Select Province' },
    { name: 'city', label: 'City', type: 'combo', placeholder: 'Select City' },
    { name: 'district', label: 'District', type: 'combo', placeholder: 'Select District' },
    { name: 'address', label: 'Address', type: 'text' },
  ],
]

const EMPTY_FORM = {
  mrNo: '',
  oldMrNo: '',
  image: '',
  prefix: 'Mr.',
  patientName: '',
  relation: 'S/O',
  relationName: '',
  gender: 'Male',
  maritalStatus: 'Single',
  occupation: '',
  disease: '',
  age: '',
  ageUnit: 'Years',
  religion: 'Islam',
  cnic: '',
  phone: '',
  email: '',
  bloodGroup: '',
  nationality: 'Pakistani',
  province: '',
  city: '',
  district: '',
  address: '',
}

const MR_MODAL = {
  title: 'Search M.R.No',
  fromDate: 'From Date:',
  toDate: 'To Date:',
  search: 'Search',
  columns: ['Action', 'M.R.No', 'Patient Name', 'Relative Name', 'Gender', 'CNIC', 'Phone', 'Age'],
  empty: 'No records found',
  select: 'Select patient',
  footer: 'BBS HealthMatrix',
}

const DISEASE_MODAL = {
  title: "Disease's Modal",
  columns: ['Action', 'Disease ID', 'Disease Name'],
  empty: 'No records',
  select: 'Select disease',
  footer: 'Builder And Developed By BBS HealthMatrix',
}

const DIALOG_TEXT = {
  requiredTitle: 'Required',
  isRequired: 'is required.',
  saveTitle: 'Are you sure?',
  saveMsg: 'Are you sure to save this patient?',
  updateMsg: 'Are you sure to update this patient?',
  nameLabel: 'PATIENT NAME',
  close: 'Close',
  ok: 'OK',
  yes: 'Yes',
  no: 'No',
}

/* Sample patients (date = days before today, so they show in the Search M.R.No popup) */
const daysAgo = (n) => {
  const day = new Date()
  day.setDate(day.getDate() - n)
  const pad = (v) => String(v).padStart(2, '0')
  return `${day.getFullYear()}-${pad(day.getMonth() + 1)}-${pad(day.getDate())}`
}

const RECORDS = [
  {
    ...EMPTY_FORM,
    id: 1,
    mrNo: 'MR-000001',
    patientName: 'Muhammad Ali',
    relationName: 'Ahmed Ali',
    maritalStatus: 'Married',
    age: '45',
    cnic: '42101-1234567-1',
    phone: '03001234567',
    province: 'Sindh',
    city: 'SUKKUR',
    district: 'SUKKUR',
    createdAt: daysAgo(0),
  },
  {
    ...EMPTY_FORM,
    id: 2,
    mrNo: 'MR-000002',
    prefix: 'Mrs.',
    patientName: 'Ayesha Bibi',
    relation: 'W/O',
    relationName: 'Imran Khan',
    gender: 'Female',
    maritalStatus: 'Married',
    age: '32',
    cnic: '42201-7654321-2',
    phone: '03117654321',
    disease: 'Fever',
    createdAt: daysAgo(0),
  },
  {
    ...EMPTY_FORM,
    id: 3,
    mrNo: 'MR-000003',
    prefix: 'Master',
    patientName: 'Hamza Raza',
    relationName: 'Raza Hussain',
    age: '8',
    phone: '03215550001',
    disease: 'Diarrhea',
    createdAt: daysAgo(1),
  },
]

const ICONS = {
  ecg: 'M0 26h60l10-16 12 32 12-38 10 22h96',
  patient: ['M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M4 21a8 8 0 0 1 16 0', 'M18 3v4', 'M16 5h4'],
  search: ['M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z', 'M20 20l-3.5-3.5'],
  save: ['M5 3h11l3 3v15H5z', 'M8 3v5h8V3', 'M8 21v-7h8v7'],
  refresh: ['M20 11a8 8 0 1 0-2.3 5.7', 'M20 4v7h-7'],
  check: ['M5 12l5 5L20 7'],
  chevDown: 'M6 9l6 6 6-6',
  close: 'M6 6l12 12M18 6L6 18',
}

export {
  PAGE,
  COUNTERS,
  FORM_TEXT,
  CITIES,
  DISTRICTS,
  DISEASES,
  ROWS,
  EMPTY_FORM,
  MR_MODAL,
  DISEASE_MODAL,
  DIALOG_TEXT,
  RECORDS,
  ICONS,
}