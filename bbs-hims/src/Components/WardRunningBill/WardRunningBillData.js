/* Ward Running Bill popup (opens from the bed panel "Running Bill" button) */
const BILL = {
  title: 'Ward Running Bill',
  chips: { ipd: 'IPD:', mr: 'MR:', bed: 'Bed:', ward: 'Ward:', consultant: 'Consultant:' },
  stats: {
    total: 'Total Amount',
    discount: 'Discount',
    net: 'Net Amount',
    advance: 'Advance',
    paid: 'Paid Amount',
    balance: 'Balance Due',
    refund: 'Refund / Credit',
    beds: 'Occupied Beds',
  },
  detailsCard: 'Running Bill Details',
  cols: { date: 'Date', category: 'Category', name: 'Service / Item Name', qty: 'Qty', rate: 'Rate', amount: 'Amount', discount: 'Discount', net: 'Net' },
  code: 'Code:',
  totals: 'Displayed Totals',
  totalRows: 'Total Rows:',
  empty: 'No bill details found.',
  dash: '—',
  brand: 'BBS HealthMatrix',
  close: 'Close',
}

/* Money already received for each IPD No (none on the old site) */
const PAYMENTS = {
  'I-2026/000006': { advance: 0, paid: 0, refund: 0 },
}

/* Running bill rows for each IPD No (date = yyyy-mm-ddThh:mm) */
const SAMPLE = {
  'I-2026/000006': [
    { date: '2026-09-03T11:31', category: 'Bed Charges', name: 'BED-01', code: '1', qty: 1, rate: 1000, discount: 0 },
    { date: '2026-10-14T13:47', category: 'Bed Charges', name: 'BED-02', code: '2', qty: 9, rate: 1000, discount: 0 },
    { date: '2026-10-21T01:03', category: 'Bed Charges', name: 'BED-01', code: '1', qty: 6, rate: 1000, discount: 0 },
    { date: '2026-10-24T12:31', category: 'Bed Charges', name: 'BED-02', code: '2', qty: 3, rate: 1000, discount: 0 },
  ],
}

const ICONS = {
  bill: ['M6 3h9l4 4v14H6z', 'M14 3v5h5', 'M12 10v7', 'M14 11.5c0-.8-.9-1.5-2-1.5s-2 .7-2 1.5.9 1.3 2 1.5 2 .7 2 1.5-.9 1.5-2 1.5-2-.7-2-1.5'],
  close: ['M6 6l12 12', 'M18 6L6 18'],
  user: ['M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M4 21a8 8 0 0 1 16 0'],
  bag: ['M9 4h6l-1.5 3h-3z', 'M10.5 7C6 9 4 13 4 16a4 4 0 0 0 4 4h8a4 4 0 0 0 4-4c0-3-2-7-6.5-9'],
  percent: ['M19 5L5 19', 'M7 5a2 2 0 1 0 0 4 2 2 0 0 0 0-4z', 'M17 15a2 2 0 1 0 0 4 2 2 0 0 0 0-4z'],
  receipt: ['M6 3h12v18l-3-2-3 2-3-2-3 2z', 'M9 8h6', 'M9 12h6', 'M9 16h3'],
  hand: ['M3 15h3l4 2h5a2 2 0 0 0 0-4h-3', 'M6 15v5', 'M6 20h9l6-4', 'M15 3v8', 'M17 5h-3a1.5 1.5 0 0 0 0 3h2a1.5 1.5 0 0 1 0 3h-3'],
  checkCircle: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M8 12l3 3 5-6'],
  scale: ['M12 4v16', 'M8 20h8', 'M5 7h14', 'M5 7l-3 6a3 3 0 0 0 6 0z', 'M19 7l-3 6a3 3 0 0 0 6 0z'],
  undo: ['M4 4v6h6', 'M5 15a8 8 0 1 0 2-9l-3 4'],
  bed: ['M3 18V6', 'M3 14h18v4', 'M21 14v-2a3 3 0 0 0-3-3h-7v5', 'M7 9a2 2 0 1 0 0 .01'],
  list: ['M9 6h11', 'M9 12h11', 'M9 18h11', 'M4 6l1 1 2-2', 'M4 12l1 1 2-2', 'M4 18l1 1 2-2'],
}

export { BILL, PAYMENTS, SAMPLE, ICONS }