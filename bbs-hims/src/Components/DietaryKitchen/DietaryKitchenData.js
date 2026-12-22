/* Dietary & Kitchen Requests (Wards > Ward Services > Dietary Kitchen Management) */
const PAGE = {
  eyebrow: 'WARDS · WARD SERVICES',
  title: 'Dietary & Kitchen Requests',
}

/* Header counters: saved diet plans (by date) */
const COUNTERS = [
  { key: 'today', label: 'TODAY' },
  { key: 'month', label: 'THIS MONTH' },
  { key: 'year', label: 'THIS YEAR' },
]

/* Heartbeat line in the header (same as Ward Management) */
const ECG = 'M0 26h60l10-16 12 32 12-38 10 22h96'

const FORM = {
  title: 'DIETARY & KITCHEN REQUESTS',
  live: 'KITCHEN LIVE',
  reset: 'RESET',
  save: 'SAVE DIET PLAN (F10)',
  saved: 'Diet plan saved successfully!',
  cleared: 'Form reset',
}

/* Tabs. span = width out of 12 columns; options = dropdown; alert = red label and box;
   numeric = numbers only; queue = shows the kitchen queue table */
const TABS = [
  {
    key: 'diet',
    label: 'Diet Type',
    icon: 'utensils',
    section: 'PATIENT DIET CLASSIFICATION',
    fields: [
      { key: 'category', label: 'GENERAL DIET CATEGORY', span: 4, options: ['Regular / Normal Diet', 'Soft / Semi-Solid', 'Liquid Diet (Full)', 'Clear Liquid', 'High Protein', 'Low Sodium (Salt-Free)'] },
      { key: 'allergies', label: 'ALLERGIES(FOOD)', span: 4, ph: 'e.g. Dairy, Nuts, Gluten' },
      { key: 'preference', label: 'RELIGIOUS/PERSONAL PREF.', span: 4, options: ['Vegetarian', 'Halal', 'Vegan'] },
    ],
  },
  {
    key: 'npo',
    label: 'NPO Status',
    icon: 'ban',
    section: 'NIL PER OS(NPO) INSTRUCTIONS',
    fields: [
      { key: 'npoStatus', label: 'NPO STATUS', span: 3, options: ['Active(No Food/Water)', 'Inactive', 'Sips of Water Only'], alert: true },
      { key: 'npoStart', label: 'START DATE/TIME', span: 3, type: 'datetime-local' },
      { key: 'npoEnd', label: 'END DATE/TIME(EXPECTED)', span: 3, type: 'datetime-local' },
      { key: 'procedureLink', label: 'PROCEDURE LINK', span: 3, ph: 'Surgery Ref No.' },
    ],
  },
  {
    key: 'diabetic',
    label: 'Diabetic Diet',
    icon: 'drop',
    section: 'DIABETIC & CALORIE CONTROL',
    fields: [
      { key: 'diabetesType', label: 'DIABETES TYPE', span: 3, options: ['Type 1', 'Type 2', 'Gestational'] },
      { key: 'calories', label: 'CALORIE LIMIT(KCAL)', span: 3, ph: 'e.g. 1800', numeric: true },
      { key: 'sugar', label: 'SUGAR REPLACEMENT', span: 3, options: ['Stevia', 'Sucralose', 'No Sweetener'] },
      { key: 'insulin', label: 'INSULIN TIMING', span: 3, ph: 'Before/After Meal' },
    ],
  },
  {
    key: 'fluid',
    label: 'Fluid Restriction',
    icon: 'glass',
    section: 'FLUID INTAKE MONITORING',
    fields: [
      { key: 'fluidLimit', label: 'DAILY LIMIT(ML)', span: 4, ph: 'e.g. 1500 ml' },
      { key: 'fluidFrequency', label: 'FREQUENCY', span: 4, options: ['Per 24 Hours', 'Per Shift'] },
      { key: 'fluidReason', label: 'REASON', span: 4, ph: 'e.g. Renal Failure / Heart failure' },
    ],
  },
  {
    key: 'meal',
    label: 'Meal Tracking',
    icon: 'clipboard',
    section: 'MEAL DELIVERY & CONSUMPTION LOG',
    fields: [
      { key: 'mealPeriod', label: 'MEAL PERIOD', span: 3, options: ['Breakfast', 'Mid-Day Snack', 'Lunch', 'Evening Tea', 'Dinner'] },
      { key: 'mealStatus', label: 'STATUS', span: 3, options: ['Served', 'Pending', 'Refused by Patient'] },
      { key: 'consumption', label: 'CONSUMPTION %', span: 3, options: ['100% (Finished)', '75%', '50%', '25%', '0% (Not Eaten)'] },
      { key: 'deliveryStaff', label: 'DELIVERY STAFF', span: 3, ph: 'Name of Waiter/Nurse' },
    ],
  },
  { key: 'queue', label: 'Kitchen Queue', icon: 'list', section: 'PENDING ORDERS TO KITCHEN', queue: true },
]

/* Kitchen Queue tab */
const QUEUE = {
  columns: ['Bed No', 'Patient Name', 'Diet Plan', 'Request Time', 'Priority', 'Action'],
  empty: 'No pending orders in the kitchen.',
  complete: 'Complete',
  done: 'Order marked as completed',
}

/* Saved diet plans and the kitchen queue are kept in the browser */
const STORE = 'hims_diet_plans'
const QUEUE_STORE = 'hims_kitchen_queue'

/* Pending kitchen orders (priority = High or Normal) */
const ORDERS = [{ id: 'k1', bed: 'ICU-04', patient: 'M.Ibrahim', diet: 'NPO', time: '10:15 AM', priority: 'High' }]

const ICONS = {
  utensils: ['M7 3v8', 'M5 3v5a2 2 0 0 0 4 0V3', 'M7 11v10', 'M17 3c-2 0-3 2-3 5s1 4 3 4v9'],
  ban: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M6 6l12 12'],
  drop: ['M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z'],
  glass: ['M6 3h12l-2 18H8z', 'M7 9h10'],
  clipboard: ['M9 4h6v3H9z', 'M7 5H5v16h14V5h-2', 'M9 12h6', 'M9 16h4'],
  list: ['M9 6h11', 'M9 12h11', 'M9 18h11', 'M4 6h.01', 'M4 12h.01', 'M4 18h.01'],
  reset: ['M4 4v6h6', 'M5 15a8 8 0 1 0 2-9l-3 4'],
  save: ['M5 3h11l3 3v15H5z', 'M8 3v6h8V3', 'M8 21v-7h8v7'],
  checkCircle: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M8 12l3 3 5-6'],
  x: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M9 9l6 6', 'M15 9l-6 6'],
}

export { PAGE, COUNTERS, ECG, FORM, TABS, QUEUE, STORE, QUEUE_STORE, ORDERS, ICONS }