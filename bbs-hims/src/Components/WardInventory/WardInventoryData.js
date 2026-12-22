/* Ward Inventory & Consumables (Wards > Ward Services > Ward Inventory Consumables) */
const PAGE = {
  eyebrow: 'WARDS · WARD SERVICES',
  title: 'Ward Inventory & Consumables',
}

/* Header counters: processed stock logs (by date) */
const COUNTERS = [
  { key: 'today', label: 'TODAY' },
  { key: 'month', label: 'THIS MONTH' },
  { key: 'year', label: 'THIS YEAR' },
]

/* Heartbeat line in the header (same as Ward Management) */
const ECG = 'M0 26h60l10-16 12 32 12-38 10 22h96'

const FORM = {
  title: 'WARD INVENTORY & CONSUMABLES',
  live: 'LIVE STOCK MONITOR',
  reset: 'RESET',
  save: 'PROCESS STOCK LOG (F10)',
  saved: 'Stock log processed successfully!',
  cleared: 'Form reset',
}

/* Tabs. span = width out of 12 columns; options = dropdown; value = starting value;
   numeric = numbers only; notice = amber message above the fields */
const TABS = [
  {
    key: 'syringes',
    label: 'Syringes',
    icon: 'syringe',
    section: 'SYRINGES ALLOCATION LEDGER',
    fields: [
      { key: 'syringeType', label: 'SYRINGE SPECIFICATION TYPE', span: 6, options: ['2 mL Syringe (with Luer Lock)', '5 mL Syringe (Standard)', '10 mL Syringe (Standard)', '50 mL Perfuser / Syringe Pump Spec', 'Insulin Syringe (U-100 Integrated Needle)'] },
      { key: 'ledgerType', label: 'ACTION LEDGER TYPE', span: 6, options: ['Issue / Disburse to Patient Bed', 'Receive from Main Store', 'Return to Main Store', 'Damaged / Expired Write-off'] },
      { key: 'syringeQty', label: 'QUANTITY COUNT(UNITS)', span: 6, value: '10', numeric: true },
      { key: 'badgeId', label: 'AUTHORIZED STAFF BADGE ID', span: 6, ph: 'e.g., RN-2026-88' },
    ],
  },
  {
    key: 'iv',
    label: 'IV Sets',
    icon: 'drop',
    section: 'IV INFUSION SETS LOGISTICS',
    fields: [
      { key: 'ivType', label: 'IV SET TYPE VARIANT', span: 6, options: ['Macro - Drip Infusion Set (20 drops/mL)', 'Micro - Drip Pediatric Set (60 drops/mL)', 'Blood Transfusion Filter Set', 'Burette Fluid Infusion Set'] },
      { key: 'ivQty', label: 'QUANTITY LOG COUNT(BOXES/UNITS)', span: 6, value: '5', numeric: true },
      { key: 'lotCode', label: 'MANUFACTURER BATCH / LOT CODE REFERENCE', span: 12, ph: 'e.g., LOT-IV-2026B (Mandatory for recalls)' },
    ],
  },
  {
    key: 'gloves',
    label: 'Gloves',
    icon: 'hand',
    section: 'GLOVES INVENTORY ALLOCATION',
    fields: [
      { key: 'gloveType', label: 'GLOVE MATERIAL CLASS & SIZE', span: 8, options: ['Nitrile Examination Gloves - Small', 'Nitrile Examination Gloves - Medium', 'Nitrile Examination Gloves - Large', 'Sterile Surgical Gloves - Size 7.0', 'Sterile Surgical Gloves - Size 7.5'] },
      { key: 'gloveQty', label: 'BOX DISPENSE COUNT', span: 4, value: '2', numeric: true },
    ],
  },
  {
    key: 'dressing',
    label: 'Dressing Items',
    icon: 'bandage',
    section: 'WOUND DRESSING MATERIALS MATRIX',
    fields: [
      { key: 'dressingItem', label: 'DRESSING CONSUMABLE ITEM', span: 8, options: ['Sterile Gauze Pads 4x4 (Packs)', 'Transparent Film Dressing (Tegaderm)', 'Micropore Hypoallergenic Tape', 'Absorbent ABD Pads'] },
      { key: 'dressingQty', label: 'ALLOCATED LOG VOLUME', span: 4, value: '15', numeric: true },
    ],
  },
  {
    key: 'oxygen',
    label: 'Oxygen Cylinders',
    icon: 'cylinder',
    section: 'OXYGEN CYLINDERS CRITICAL MONITOR',
    notice: { icon: 'warning', text: 'EMERGENCY PRECAUTION ALERT: Low pressure tanks require instantaneous telemetry replacements.' },
    fields: [
      { key: 'cylinderId', label: 'PHYSICAL CYLINDER ASSET ID BARCODE', span: 6, value: 'O2-CYL-8841' },
      { key: 'pressure', label: 'TANK GAUGE PRESSURE ASSESSMENT', span: 6, options: ['Full Charge (> 2000 PSI)', 'Partial Charge (~ 1000 PSI)', 'Critically Low Flag (< 500 PSI) - Urgent Swap'] },
      { key: 'zone', label: 'ASSIGNED WARD SECTOR / BACKUP ZONE', span: 12, value: 'ICU Ward - Backup Corridor Rack B' },
    ],
  },
]

/* Processed stock logs are kept in the browser */
const STORE = 'hims_ward_stock_logs'

const ICONS = {
  boxes: ['M3 13h8v8H3z', 'M13 13h8v8h-8z', 'M8 3h8v8H8z'],
  syringe: ['M18 2l4 4', 'M17 7l3-3', 'M19 9l-9 9-4 1 1-4 9-9z', 'M11 11l2 2', 'M2 22l4-4'],
  drop: ['M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z'],
  hand: ['M8 13V5a1.5 1.5 0 0 1 3 0v6', 'M11 11V4a1.5 1.5 0 0 1 3 0v7', 'M14 11V5a1.5 1.5 0 0 1 3 0v8', 'M8 13l-2-2a1.5 1.5 0 0 0-2 2l4 5a5 5 0 0 0 4 2h2a5 5 0 0 0 5-5v-2'],
  bandage: ['M4 14l10-10a3 3 0 0 1 4 4L8 18a3 3 0 0 1-4-4z', 'M10 10h.01', 'M12 12h.01', 'M10 12h.01', 'M12 10h.01'],
  cylinder: ['M9 3h6v3H9z', 'M8 6h8a2 2 0 0 1 2 2v12a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V8a2 2 0 0 1 2-2z', 'M6 11h12'],
  warning: ['M12 3l10 18H2z', 'M12 10v4', 'M12 17h.01'],
  reset: ['M4 4v6h6', 'M5 15a8 8 0 1 0 2-9l-3 4'],
  save: ['M5 3h11l3 3v15H5z', 'M8 3v6h8V3', 'M8 21v-7h8v7'],
  checkCircle: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M8 12l3 3 5-6'],
  x: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M9 9l6 6', 'M15 9l-6 6'],
}

export { PAGE, COUNTERS, ECG, FORM, TABS, STORE, ICONS }