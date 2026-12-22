import { Router } from 'express'
import { requireLogin, requirePage } from '../middleware/auth.js'
import { getDashboard } from '../controllers/admDashboardController.js'

/* MenuID of the "A.D.M Dashboard" page in HIMS_MENUS (put the real number here, see 0_check_names.sql) */
const ADM_DASHBOARD_PAGE = 212

const router = Router()

/* Logged-in users who have the A.D.M Dashboard page (Admin users always) */
router.use(requireLogin, requirePage(ADM_DASHBOARD_PAGE, 'A.D.M Dashboard'))

router.get('/', getDashboard)

export default router