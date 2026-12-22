import express from 'express'
import cors from 'cors'
import { getPool } from './config/db.js'
import { notFound, errorHandler } from './middleware/errorHandler.js'
import auth from './routes/auth.js'
import userManagement from './routes/userManagement.js'
import menuRights from './routes/menuRights.js'
import serviceRights from './routes/serviceRights.js'
import departmentRights from './routes/departmentRights.js'
import securityTypes from './routes/securityTypes.js'
import wardRights from './routes/wardRights.js'
import panelRights from './routes/panelRights.js'
import erDashboard from './routes/erDashboard.js'
import admDashboard from './routes/admDashboard.js'
import opdDashboard from './routes/opdDashboard.js'
import bmsiDashboardRoutes from './routes/bmsiDashboard.js'
import physioDashboardRoutes from './routes/physioDashboard.js'
import workshopDashboardRoutes from './routes/workshopDashboard.js'
import ipdDashboardRoutes from './routes/ipdDashboard.js'
import reportDoctors from './routes/reportDoctors.js'
import consultants from './routes/consultants.js'
import headServices from './routes/headServices.js'
import services from './routes/services.js'
import serviceCharges from './routes/serviceCharges.js'
import wards from './routes/Wards.js'
import subWards from './routes/subWards.js'
import beds from './routes/Beds.js'
import catastroRoutes from './routes/catastros.js'
import complainRoutes from './routes/complains.js'
import diseaseRoutes from './routes/diseases.js'
import opdDepartRoutes from './routes/opdDepartments.js'
import panelRoutes from './routes/panels.js'
import provinceRoutes from './routes/provinces.js'
import cityRoutes from './routes/cities.js'
import districtRoutes from './routes/districts.js'
import areaRoutes from './routes/Areas.js'   
import erDoctorRoutes from './routes/erDoctors.js'
import emrRoutes from './routes/Emr.js'
import erVitalsRoutes from './routes/erVitals.js'
import erAdmRoutes from './routes/erAdm.js'
import deathCertificateRoutes from './routes/deathCertificates.js'
import birthCertificateRoutes from './routes/birthCertificates.js';

const app = express()
const PORT = process.env.PORT || 5000

/* ---------- Security ---------- */
/* Do not tell visitors that the server runs Express */
app.disable('x-powered-by')
/* Basic browser protections on every reply */
app.use((req, res, next) => {
  res.set({
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'same-origin',
  })
  next()
})

/* ---------- Middleware ---------- */
app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }))
/* 10mb so report pages can send their uploaded images */
app.use(express.json({ limit: '10mb' }))

/* ---------- Health check: is the API up and can it reach SQL Server? (no database details are shown) ---------- */
app.get('/api/health', async (req, res) => {
  await getPool()
  res.json({ ok: true, database: 'connected' })
})

/* ---------- Page routes (each route file says who may use it) ---------- */
app.use('/api/auth', auth)
app.use('/api/users', userManagement)
app.use('/api/menu-rights', menuRights)
app.use('/api/service-rights', serviceRights)
app.use('/api/department-rights', departmentRights)
app.use('/api/security-types', securityTypes)
app.use('/api/ward-rights', wardRights)
app.use('/api/panel-rights', panelRights)
app.use('/api/er-dashboard', erDashboard)
app.use('/api/adm-dashboard', admDashboard)
app.use('/api/opd-dashboard', opdDashboard)
app.use('/api/bmsi-dashboard', bmsiDashboardRoutes)
app.use('/api/physio-dashboard', physioDashboardRoutes)
app.use('/api/workshop-dashboard', workshopDashboardRoutes)
app.use('/api/ipd-dashboard', ipdDashboardRoutes)
app.use('/api/report-doctors', reportDoctors)
app.use('/api/consultants', consultants)
app.use('/api/head-services', headServices)   // before notFound
app.use('/api/services', services)   // before notFound
app.use('/api/service-charges', serviceCharges)   // before notFound
app.use('/api/wards', wards)   // before notFound
app.use('/api/sub-wards', subWards)   // before notFound
app.use('/api/beds', beds)   // before notFound
app.use('/api/catastros', catastroRoutes)
app.use('/api/complains', complainRoutes)
app.use('/api/diseases', diseaseRoutes) 
app.use('/api/opd-departments', opdDepartRoutes)
app.use('/api/panels', panelRoutes)
app.use('/api/provinces', provinceRoutes)
app.use('/api/cities', cityRoutes)
app.use('/api/districts', districtRoutes)
app.use('/api/areas', areaRoutes) 
app.use('/api/er-doctors', erDoctorRoutes)
app.use('/api/emr', emrRoutes)    
app.use('/api/er-vitals', erVitalsRoutes)  
app.use('/api/er-adm', erAdmRoutes)
app.use('/api/death-certificates', deathCertificateRoutes)
app.use('/api/birth-certificates', birthCertificateRoutes);

/* ---------- Unknown API address, then every error ---------- */
app.use('/api', notFound)
app.use(errorHandler)

app.listen(PORT, () => {
  console.log(`BBS HIMS API running on http://localhost:${PORT}`)
  /* Test the database once at start so a wrong .env shows up straight away */
  getPool()
    .then(() => console.log(`Connected to SQL Server: ${process.env.DB_SERVER} / ${process.env.DB_NAME}`))
    .catch((err) => console.error(`SQL Server connection failed: ${err.message}`))
})