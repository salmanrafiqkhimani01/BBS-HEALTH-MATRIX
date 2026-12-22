/* Analyzer Interface Setup (L.M.S > LIMS Setup > Analyzer Interface Setup) */
const PAGE = {
  eyebrow: 'L.M.S · LIMS · ANALYZER INTEGRATION',
  title: 'Analyzer Interface Setup',
  subtitle: 'Register laboratory analyzers and configure TCP/IP or Serial/RS232 communication.',
}

/* Header counters: analyzers registered (by created date) */
const COUNTERS = [
  { key: 'today', label: 'TODAY' },
  { key: 'month', label: 'THIS MONTH' },
  { key: 'year', label: 'THIS YEAR' },
]

/* Heartbeat line in the header (same as Ward Management) */
const ECG = 'M0 26h60l10-16 12 32 12-38 10 22h96'

const TOOLBAR = [
  { key: 'new', label: 'New', icon: 'plus' },
  { key: 'refresh', label: 'Refresh', icon: 'refresh' },
  { key: 'save', label: 'Save Analyzer', icon: 'save', primary: true },
]

const MACHINE_TYPES = ['Hematology', 'Chemistry', 'Immunology', 'Coagulation', 'Microbiology', 'Urinalysis', 'Electrolyte', 'Blood Gas', 'Molecular', 'Other']
const PROTOCOLS = ['ASTM', 'HL7', 'Vendor Specific']
const CONNECTIONS = [
  { key: 'TCP', label: 'TCP / IP' },
  { key: 'SERIAL', label: 'Serial / RS232' },
]
const STATUSES = ['Active', 'Inactive']
const DIRECTIONS = ['Bidirectional', 'Unidirectional']

/* Serial / RS232 options */
const COM_PORTS = ['COM1', 'COM2', 'COM3', 'COM4', 'COM5', 'COM6', 'COM7', 'COM8']
const BAUD_RATES = ['1200', '2400', '4800', '9600', '19200', '38400', '57600', '115200']
const DATA_BITS = ['7', '8']
const PARITIES = ['None', 'Even', 'Odd', 'Mark', 'Space']
const STOP_BITS = ['1', '1.5', '2']

const INFO = {
  title: 'Analyzer Information',
  code: 'Analyzer Code *',
  name: 'Analyzer Name *',
  type: 'Machine Type',
  typePick: 'Select Machine Type',
  manufacturer: 'Manufacturer',
  model: 'Model',
  protocol: 'Protocol *',
  connection: 'Connection Type *',
  status: 'Status',
}

const CONNECT = {
  title: 'Connection Setup',
  host: 'IP Address / Host *',
  port: 'TCP Port *',
  com: 'COM Port *',
  comPick: 'Select COM Port',
  baud: 'Baud Rate',
  dataBits: 'Data Bits',
  parity: 'Parity',
  stopBits: 'Stop Bits',
  direction: 'Direction',
  tcpNote: { bold: 'TCP/IP Machine Link:', text: "Enter the analyzer's real IP address / host and listening port. ASTM / HL7 communication will later be handled by the LIS Interface Listener." },
  serialNote: { bold: 'Serial Machine Link:', text: 'Select the COM port the analyzer cable is connected to and match the baud rate / data bits / parity / stop bits set on the analyzer.' },
}

const LIST = {
  title: 'Registered Analyzers',
  count: '{n} Analyzers',
  columns: ['Code', 'Analyzer', 'Type', 'Manufacturer', 'Model', 'Protocol', 'Connection', 'Host / COM', 'Status', 'Action'],
  empty: 'No analyzer registered.',
  edit: 'Edit',
  notConfigured: 'NOT_CONFIGURED',
}

const MSG = {
  codeRequired: 'Analyzer Code is required.',
  nameRequired: 'Analyzer Name is required.',
  protocolRequired: 'Protocol is required.',
  hostRequired: 'IP Address / Host is required.',
  portInvalid: 'Enter a valid TCP Port (1 - 65535).',
  comRequired: 'COM Port is required.',
  codeTaken: 'Analyzer Code {code} already exists.',
  saved: 'Analyzer {code} saved',
  updated: 'Analyzer {code} updated',
  loaded: 'Analyzer {code} loaded for editing',
  refreshed: 'Analyzer list refreshed',
  cleared: 'New analyzer',
}

/* Analyzers are kept in the browser */
const STORE = 'hims_lims_analyzers'

/* New analyzer code: AN-00001 */
const CODE_PREFIX = 'AN-'

/* Registered analyzers (the same records as the old site) */
const TCP_BLANK = { host: '', port: '', com: '', baud: '9600', dataBits: '8', parity: 'None', stopBits: '1' }
const ANALYZERS = [
  { ...TCP_BLANK, code: 'SYSMEX-XN1000', name: 'Sysmex XN-1000', type: 'Hematology', manufacturer: 'Sysmex', model: 'XN-1000', protocol: '', connection: 'TCP', status: 'Active', direction: 'Unidirectional' },
  { ...TCP_BLANK, code: 'HIT2', name: 'HIT2', type: 'Chemistry', manufacturer: '', model: '', protocol: '', connection: 'TCP', status: 'Active', direction: 'Unidirectional' },
  { ...TCP_BLANK, code: 'HIT1', name: 'HIT1', type: 'Chemistry', manufacturer: '', model: '', protocol: '', connection: 'TCP', status: 'Active', direction: 'Unidirectional' },
  { ...TCP_BLANK, code: 'C14', name: 'C14', type: 'Chemistry', manufacturer: '', model: '', protocol: '', connection: 'TCP', status: 'Active', direction: 'Unidirectional' },
  { ...TCP_BLANK, code: 'AN-00001', name: 'Mindray BS-240', type: 'Chemistry', manufacturer: 'Mindray', model: 'BS-240', protocol: 'ASTM', connection: 'TCP', host: '192.168.1.50', port: '6000', status: 'Active', direction: 'Bidirectional' },
]

const ICONS = {
  plus: ['M12 5v14', 'M5 12h14'],
  refresh: ['M4 4v6h6', 'M20 20v-6h-6', 'M5 15a8 8 0 0 0 14 2', 'M19 9A8 8 0 0 0 5 7'],
  save: ['M5 3h11l3 3v15H5z', 'M8 3v6h8V3', 'M8 21v-7h8v7'],
  flask: ['M9 3h6', 'M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-5-9V3', 'M7.5 15h9'],
  network: ['M9 3h6v5H9z', 'M3 16h6v5H3z', 'M15 16h6v5h-6z', 'M12 8v4', 'M6 16v-4h12v4'],
  list: ['M9 6h11', 'M9 12h11', 'M9 18h11', 'M4 6h.01', 'M4 12h.01', 'M4 18h.01'],
  edit: ['M4 20h4L19 9l-4-4L4 16z', 'M13 7l4 4'],
  info: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 11v5', 'M12 8h.01'],
  xCircle: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M9 9l6 6', 'M15 9l-6 6'],
  alert: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 7v6', 'M12 16h.01'],
  checkCircle: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M8 12l3 3 5-6'],
}

export {
  PAGE, COUNTERS, ECG, TOOLBAR, MACHINE_TYPES, PROTOCOLS, CONNECTIONS, STATUSES, DIRECTIONS, COM_PORTS, BAUD_RATES, DATA_BITS, PARITIES,
  STOP_BITS, INFO, CONNECT, LIST, MSG, STORE, CODE_PREFIX, ANALYZERS, ICONS,
}