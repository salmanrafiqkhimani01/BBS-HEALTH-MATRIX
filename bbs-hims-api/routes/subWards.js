import { Router } from 'express'
import { requireLogin, requirePage } from '../middleware/auth.js'
import { listSubWards, createSubWard, updateSubWard, updateStatus } from '../controllers/subWardController.js'

/* MenuID of the "Sub Ward" page in HIMS_MENUS (fill in the real MenuID) */
const SUB_WARD_PAGE = 0

const router = Router()

/* Logged-in users who have the Sub Ward page (Admin users always) */
router.use(requireLogin, requirePage(SUB_WARD_PAGE, 'Sub Ward'))

router.get('/', listSubWards)
router.post('/', createSubWard)
router.put('/:code', updateSubWard)
router.put('/:code/status', updateStatus)

export default router