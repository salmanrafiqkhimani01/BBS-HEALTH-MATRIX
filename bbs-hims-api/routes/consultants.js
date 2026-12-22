import { Router } from 'express'
import { requireLogin, requirePage } from '../middleware/auth.js'
import { listConsultants, createConsultant, updateConsultant, updateStatus } from '../controllers/consultantController.js'

/* MenuID of the "Consultant/Doctor Setup" page in HIMS_MENUS (fill in the real MenuID) */
const CONSULTANT_PAGE = 0

const router = Router()

/* Logged-in users who have the Consultant/Doctor Setup page (Admin users always) */
router.use(requireLogin, requirePage(CONSULTANT_PAGE, 'Consultant/Doctor Setup'))

router.get('/', listConsultants)
router.post('/', createConsultant)
router.put('/:code', updateConsultant)
router.put('/:code/status', updateStatus)

export default router