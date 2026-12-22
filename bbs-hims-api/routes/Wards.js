import { Router } from 'express'
import { requireLogin, requirePage } from '../middleware/auth.js'
import { listWards, createWard, updateWard, updateStatus } from '../controllers/wardController.js'

/* MenuID of the "Main Ward" page in HIMS_MENUS (fill in the real MenuID) */
const MAIN_WARD_PAGE = 0

const router = Router()

/* Logged-in users who have the Main Ward page (Admin users always) */
router.use(requireLogin, requirePage(MAIN_WARD_PAGE, 'Main Ward'))

router.get('/', listWards)
router.post('/', createWard)
router.put('/:code', updateWard)
router.put('/:code/status', updateStatus)

export default router