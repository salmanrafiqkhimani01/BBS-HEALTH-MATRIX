import { Router } from 'express'
import { requireLogin, requirePage } from '../middleware/auth.js'
import { listUsers, listMenus, saveMenu } from '../controllers/menuRightsController.js'

/* MenuID of the "Menus Rights" page in HIMS_MENUS */
const MENUS_RIGHT_PAGE = 22

const router = Router()

/* Logged-in users who have the Menus Rights page (Admin users always) */
router.use(requireLogin, requirePage(MENUS_RIGHT_PAGE, 'Menus Rights'))

router.get('/users', listUsers)
router.get('/menus', listMenus)
router.put('/menus', saveMenu)

export default router