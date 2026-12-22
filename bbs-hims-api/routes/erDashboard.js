import { Router } from 'express'
import { requireLogin, requirePage } from '../middleware/auth.js'
import { getDashboard } from '../controllers/erDashboardController.js'

/* MenuID of the "E.R Dashboard" page in HIMS_MENUS (put the real number here, see 0_check_names.sql) */
const ER_DASHBOARD_PAGE = 0

const router = Router()

/* Logged-in users who have the E.R Dashboard page (Admin users always) */
router.use(requireLogin, requirePage(ER_DASHBOARD_PAGE, 'E.R Dashboard'))

router.get('/', getDashboard)

export default router