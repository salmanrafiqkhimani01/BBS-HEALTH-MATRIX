import { Router } from 'express'
import { requireLogin, requirePage } from '../middleware/auth.js'
import { listDoctors, createDoctor, updateDoctor, updateStatus } from '../controllers/erDoctorController.js'

/* MenuID of the "E.R Doctor Management" page in HIMS_MENUS (fill in from the query, 0 until then) */
const ER_DOCTOR_PAGE = 0

const router = Router()

/* Logged-in users who have the E.R Doctor Management page (Admin users always) */
router.use(requireLogin, requirePage(ER_DOCTOR_PAGE, 'E.R Doctor Management'))

router.get('/', listDoctors)
router.post('/', createDoctor)
router.put('/:code', updateDoctor)
router.put('/:code/status', updateStatus)

export default router