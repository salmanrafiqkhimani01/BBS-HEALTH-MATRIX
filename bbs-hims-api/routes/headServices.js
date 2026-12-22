import { Router } from 'express'
import { requireLogin, requirePage } from '../middleware/auth.js'
import { listHeads, createHead, updateHead, updateStatus } from '../controllers/headServiceController.js'

/* MenuID of the "Main Services" page in HIMS_MENUS (fill in the real MenuID) */
const HEAD_SERVICE_PAGE = 0

const router = Router()

/* Logged-in users who have the Main Services page (Admin users always) */
router.use(requireLogin, requirePage(HEAD_SERVICE_PAGE, 'Main Services'))

router.get('/', listHeads)
router.post('/', createHead)
router.put('/:code', updateHead)
router.put('/:code/status', updateStatus)

export default router