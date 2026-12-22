import { Router } from 'express'
import { requireLogin, requirePage } from '../middleware/auth.js'
import {
  getInfo,
  getLookups,
  getPatients,
  getErVisits,
  createErVisit,
  updateErVisit,
  getAdmissions,
  createAdmission,
  updateAdmission,
} from '../controllers/erAdmController.js'

/* MenuID of the "E.R/A.D.M Registration" page in HIMS_MENUS (fill in from the query, 0 until then) */
const ER_ADM_PAGE = 0

const router = Router()

/* Logged-in users who have the E.R/A.D.M Registration page (Admin users always) */
router.use(requireLogin, requirePage(ER_ADM_PAGE, 'E.R/A.D.M Registration'))

router.get('/info', getInfo)
router.get('/lookups', getLookups)
router.get('/patients', getPatients)

/* PART 1: Emergency visits (HIMS_EMG_REG): edit only within 24 hours (checked in the procedure) */
router.get('/er', getErVisits)
router.post('/er', createErVisit)
router.put('/er', updateErVisit)

/* PART 2: Admissions (HIMS_IPD_REG): edit at any time */
router.get('/adm', getAdmissions)
router.post('/adm', createAdmission)
router.put('/adm', updateAdmission)

export default router