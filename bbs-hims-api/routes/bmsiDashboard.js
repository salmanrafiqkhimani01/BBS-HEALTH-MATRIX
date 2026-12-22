import { Router } from 'express'
import { requireLogin, requirePage } from '../middleware/auth.js'
import { getDashboard } from '../controllers/bmsiDashboardController.js'

/* MenuID of the "B.M.S.I Dashboard" page in HIMS_MENUS (put the real number here, see 0_check_names.sql) */
const BMSI_DASHBOARD_PAGE = 1

const router = Router()

/* Logged-in users who have the B.M.S.I Dashboard page (Admin users always) */
router.use(requireLogin, requirePage(BMSI_DASHBOARD_PAGE, 'B.M.S.I Dashboard'))

router.get('/', getDashboard)

export default router