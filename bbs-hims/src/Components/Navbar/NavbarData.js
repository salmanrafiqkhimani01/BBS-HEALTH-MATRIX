const ICONS = {
  chevDown: 'M6 9l6 6 6-6',
  chevUp: 'M6 15l6-6 6 6',
  chevRight: 'M9 6l6 6-6 6',
}

const NAV = [
  { label: 'Main', path: '/', chev: false, icon: 'M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z' },
  { label: 'Dashboard', path: '/dashboard', chev: true, icon: 'M4 20V10M10 20V4M16 20v-7M22 20H2' },
  {
    label: 'Master Setups',
    chev: true,
    icon: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1',
    menu: [
      {
        label: 'Doctors',
        icon: 'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4 21a8 8 0 0 1 16 0',
        children: [
          { label: 'E.R Doctor Management', path: '/admin/er-doctor-management' },
          { label: 'Reporting Doctor', path: '/admin/reporting-doctor' },
          { label: 'Consultant/Doctor Setup', path: '/admin/consultant-doctor-setup' },
        ],
      },
            {
        label: 'Services',
        icon: 'M12 3v18M3 12h18',
        children: [
          { label: 'Main Services', path: '/admin/head-services' },
          { label: 'Services Management', path: '/master-setups/services-management' },
          { label: 'Service Charges', path: '/master-setups/service-charges' },
        ],
      },
      { label: 'Wards', path: '/master-setups/wards', icon: 'M3 18V6M3 14h18v4M21 14v-3a3 3 0 0 0-3-3h-7v6' },
      { label: 'Security', path: '/master-setups/security', icon: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z' },
      { label: 'Management', path: '/master-setups/management', icon: 'M3 8h18v12H3zM9 8V5h6v3' },
      { label: 'Region', path: '/master-setups/region', icon: 'M9 4L3 6v14l6-2 6 2 6-2V4l-6 2zM9 4v14M15 6v14' },
      { label: 'Laboratory', path: '/master-setups/laboratory', icon: 'M9 3h6M10 3v6l-5 10a1 1 0 0 0 1 2h12a1 1 0 0 0 1-2l-5-10V3' },
    ],
  },
  { label: 'E.H.I.M.S', path: '/ehims', chev: true, icon: 'M6 2h9l5 5v15H6zM14 2v6h6' },
  { label: 'Wards', path: '/wards', chev: true, icon: 'M3 18V6M3 14h18v4M21 14v-3a3 3 0 0 0-3-3h-7v6' },
  { label: 'Psychiatrist', path: '/psychiatrist', chev: true, icon: 'M12 4a7 7 0 0 0-7 7c0 2.5 1.3 4.2 3 5.3V20h8v-3.7c1.7-1.1 3-2.8 3-5.3a7 7 0 0 0-7-7zM12 4v16' },
  { label: 'L.M.S', path: '/lms', chev: true, icon: 'M4 4h6a2 2 0 0 1 2 2v14a2 2 0 0 0-2-2H4zM20 4h-6a2 2 0 0 0-2 2v14a2 2 0 0 1 2-2h6z' },
  { label: 'Supply Chain', path: '/supply-chain', chev: true, icon: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z' },
  { label: 'Finance', path: '/finance', chev: true, icon: 'M3 10l9-6 9 6M5 10v8M10 10v8M14 10v8M19 10v8M3 21h18' },
  { label: 'Blood Bank', path: '/blood-bank', chev: true, icon: 'M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z' },
]

export { NAV, ICONS }