import { Router } from 'express'
import { requireLogin, requirePage } from '../middleware/auth.js'
import { getLookups, getPatients, getPrevious, createVitals } from '../controllers/erVitalsController.js'

/* MenuID of the "E.R Vitals" page in HIMS_MENUS (fill in from the query, 0 until then) */
const ER_VITALS_PAGE = 0

const router = Router()

/* Logged-in users who have the E.R Vitals page (Admin users always) */
router.use(requireLogin, requirePage(ER_VITALS_PAGE, 'E.R Vitals'))

router.get('/lookups', getLookups)
router.get('/patients', getPatients)
router.get('/previous', getPrevious)
/* Only POST: a saved vitals entry is never changed (sir's rule) */
router.post('/', createVitals)

export default router