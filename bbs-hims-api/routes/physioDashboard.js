import { Router } from 'express'
import { requireLogin, requirePage } from '../middleware/auth.js'
import { getDashboard } from '../controllers/physioDashboardController.js'

/* MenuID of the "Physiotherapy Dashboard" page in HIMS_MENUS (put the real number here, see 0_check_names.sql) */
const PHYSIO_DASHBOARD_PAGE = 41

const router = Router()

/* Logged-in users who have the Physiotherapy Dashboard page (Admin users always) */
router.use(requireLogin, requirePage(PHYSIO_DASHBOARD_PAGE, 'Physiotherapy Dashboard'))

router.get('/', getDashboard)

export default router