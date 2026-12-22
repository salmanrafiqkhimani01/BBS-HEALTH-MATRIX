import { Router } from 'express'
import { requireLogin, requirePage } from '../middleware/auth.js'
import { listUsers, listDepartments, saveDepartment } from '../controllers/departmentRightsController.js'

/* MenuID of the "Departments Rights" page in HIMS_MENUS */
const DEPARTMENT_RIGHTS_PAGE = 30

const router = Router()

/* Logged-in users who have the Department Rights page (Admin users always) */
router.use(requireLogin, requirePage(DEPARTMENT_RIGHTS_PAGE, 'Department Rights'))

router.get('/users', listUsers)
router.get('/departments', listDepartments)
router.put('/departments', saveDepartment)

export default router