import { Router } from 'express'
import { requireLogin, requirePage } from '../middleware/auth.js'
import { listUsers, createUser, updateUser } from '../controllers/userController.js'

/* MenuID of the "User Management" page in HIMS_MENUS */
const USER_MANAGEMENT_PAGE = 21

const router = Router()

/* Logged-in users who have the User Management page (Admin users always) */
router.use(requireLogin, requirePage(USER_MANAGEMENT_PAGE, 'User Management'))

router.get('/', listUsers)
router.post('/', createUser)
router.put('/:key', updateUser)

export default router