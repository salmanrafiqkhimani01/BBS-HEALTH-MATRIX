import { Router } from 'express'
import { requireLogin, requirePage } from '../middleware/auth.js'
import { listDepartments, createDepartment, updateDepartment, updateStatus } from '../controllers/opdDepartController.js'

/* MenuID of the "O.P.D Department Management" page in HIMS_MENUS */
const OPD_DEPART_PAGE = 29

const router = Router()

/* Logged-in users who have the O.P.D Department Management page (Admin users always) */
router.use(requireLogin, requirePage(OPD_DEPART_PAGE, 'O.P.D Department Management'))

router.get('/', listDepartments)
router.post('/', createDepartment)
router.put('/:code', updateDepartment)
router.put('/:code/status', updateStatus)

export default router