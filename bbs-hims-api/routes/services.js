import { Router } from 'express'
import { requireLogin, requirePage } from '../middleware/auth.js'
import { listServices, createService, updateService, updateStatus } from '../controllers/serviceController.js'

/* MenuID of the "Services Management" page in HIMS_MENUS (fill in the real MenuID) */
const SERVICE_PAGE = 0

const router = Router()

/* Logged-in users who have the Services Management page (Admin users always) */
router.use(requireLogin, requirePage(SERVICE_PAGE, 'Services Management'))

router.get('/', listServices)
router.post('/', createService)
router.put('/:code', updateService)
router.put('/:code/status', updateStatus)

export default router