import { Router } from 'express'
import { requireLogin, requirePage } from '../middleware/auth.js'
import { listPanels, createPanel, updatePanel, updateStatus } from '../controllers/panelController.js'

/* MenuID of the "Panel Management" page in HIMS_MENUS */
const PANEL_PAGE = 93

const router = Router()

/* Logged-in users who have the Panel Management page (Admin users always) */
router.use(requireLogin, requirePage(PANEL_PAGE, 'Panel Management'))

router.get('/', listPanels)
router.post('/', createPanel)
router.put('/:code', updatePanel)
router.put('/:code/status', updateStatus)

export default router