import { Router } from 'express'
import { requireLogin, requirePage } from '../middleware/auth.js'
import { getDashboard } from '../controllers/ipdDashboardController.js'

/* MenuID of the "I.P.D Dashboard" page in HIMS_MENUS (put the real number here, see 0_check_names.sql) */
const IPD_DASHBOARD_PAGE = 175

const router = Router()

/* Logged-in users who have the I.P.D Dashboard page (Admin users always) */
router.use(requireLogin, requirePage(IPD_DASHBOARD_PAGE, 'I.P.D Dashboard'))

router.get('/', getDashboard)

export default router