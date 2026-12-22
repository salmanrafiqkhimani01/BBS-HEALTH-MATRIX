import { Router } from 'express'
import { requireLogin, requirePage } from '../middleware/auth.js'
import { listTypes, createType, updateType, updateStatus } from '../controllers/securityTypeController.js'

/* MenuID of the "Security Type" page in HIMS_MENUS */
const SECURITY_TYPE_PAGE = 8

const router = Router()

/* Logged-in users who have the Security Type page (Admin users always) */
router.use(requireLogin, requirePage(SECURITY_TYPE_PAGE, 'Security Type'))

router.get('/', listTypes)
router.post('/', createType)
router.put('/:code', updateType)
router.put('/:code/status', updateStatus)

export default router