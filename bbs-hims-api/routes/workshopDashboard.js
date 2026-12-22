import { Router } from 'express'
import { requireLogin, requirePage } from '../middleware/auth.js'
import { getDashboard } from '../controllers/workshopDashboardController.js'

/* MenuID of the "WorkShop Dashboard" page in HIMS_MENUS (put the real number here, see 0_check_names.sql) */
const WORKSHOP_DASHBOARD_PAGE = 150

const router = Router()

/* Logged-in users who have the WorkShop Dashboard page (Admin users always) */
router.use(requireLogin, requirePage(WORKSHOP_DASHBOARD_PAGE, 'WorkShop Dashboard'))

router.get('/', getDashboard)

export default router