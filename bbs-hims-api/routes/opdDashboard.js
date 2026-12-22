import { Router } from 'express'
import { requireLogin, requirePage } from '../middleware/auth.js'
import { getDashboard } from '../controllers/opdDashboardController.js'

/* MenuID of the "O.P.D Dashboard" page in HIMS_MENUS */
const OPD_DASHBOARD_PAGE = 33

const router = Router()

/* Logged-in users who have the O.P.D Dashboard page (Admin users always) */
router.use(requireLogin, requirePage(OPD_DASHBOARD_PAGE, 'O.P.D Dashboard'))

router.get('/', getDashboard)

export default router