import { Router } from 'express'
import { requireLogin, requirePage } from '../middleware/auth.js'
import { listUsers, listPanels, savePanel } from '../controllers/panelRightsController.js'

/* MenuID of the "Panels Rights" page in HIMS_MENUS */
const PANELS_RIGHTS_PAGE = 352

const router = Router()

/* Logged-in users who have the Panels Rights page (Admin users always) */
router.use(requireLogin, requirePage(PANELS_RIGHTS_PAGE, 'Panels Rights'))

router.get('/users', listUsers)
router.get('/panels', listPanels)
router.put('/panels', savePanel)

export default router