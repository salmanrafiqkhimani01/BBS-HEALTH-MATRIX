import { Router } from 'express'
import { requireLogin, requirePage } from '../middleware/auth.js'
import { listComplains, createComplain, updateComplain, updateStatus } from '../controllers/complainController.js'

/* MenuID of the "Complaint Management" page in HIMS_MENUS */
const COMPLAIN_PAGE = 20

const router = Router()

/* Logged-in users who have the Complaint Management page (Admin users always) */
router.use(requireLogin, requirePage(COMPLAIN_PAGE, 'Complaint Management'))

router.get('/', listComplains)
router.post('/', createComplain)
router.put('/:code', updateComplain)
router.put('/:code/status', updateStatus)

export default router