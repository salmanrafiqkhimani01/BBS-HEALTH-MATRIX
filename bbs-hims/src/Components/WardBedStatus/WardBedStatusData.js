/* Change Bed Status dialog (opens from the bed panel "Change Status" button) */
const BED_STATUS = {
  title: 'Change Bed Status',
  select: 'Select Status',
  remarksPh: 'Reason / remarks...',
  update: 'Update Status',
  cancel: 'Cancel',
}

/* key = status saved on the bed, label = text in the list */
const OPTIONS = [
  { key: 'available', label: 'Available' },
  { key: 'reserved', label: 'Reserved' },
  { key: 'maintenance', label: 'Maintenance' },
  { key: 'outOfOrder', label: 'Out of Order' },
]

/* Every status change (with its reason) is kept in the browser under this key */
const STORE = 'hims_ward_bed_status_log'

const ICONS = {
  question: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6', 'M12 17h.01'],
}

export { BED_STATUS, OPTIONS, STORE, ICONS }