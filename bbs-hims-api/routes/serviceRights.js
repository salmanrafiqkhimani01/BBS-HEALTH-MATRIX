import { Router } from 'express'
import { requireLogin, requirePage } from '../middleware/auth.js'
import { listUsers, listDepartments, saveDepartment } from '../controllers/serviceRightsController.js'

/* MenuID of the "Services Rights" page (Head Rights) in HIMS_MENUS */
const SERVICES_RIGHTS_PAGE = 28

const router = Router()

/* Logged-in users who have the Services Rights page (Admin users always) */
router.use(requireLogin, requirePage(SERVICES_RIGHTS_PAGE, 'Services Rights'))

router.get('/users', listUsers)
router.get('/departments', listDepartments)
router.put('/departments', saveDepartment)

export default router