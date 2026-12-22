import { Router } from 'express'
import { requireLogin, requirePage } from '../middleware/auth.js'
import { listDoctors, createDoctor, updateDoctor, updateStatus } from '../controllers/reportDoctorController.js'

/* MenuID of the "Reporting Doctor" page in HIMS_MENUS */
const REPORT_DOCTOR_PAGE = 32

const router = Router()

/* Logged-in users who have the Reporting Doctor page (Admin users always) */
router.use(requireLogin, requirePage(REPORT_DOCTOR_PAGE, 'Reporting Doctor'))

router.get('/', listDoctors)
router.post('/', createDoctor)
router.put('/:code', updateDoctor)
router.put('/:code/status', updateStatus)

export default router