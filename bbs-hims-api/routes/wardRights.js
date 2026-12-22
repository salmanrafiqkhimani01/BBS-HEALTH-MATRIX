import { Router } from 'express'
import { requireLogin, requirePage } from '../middleware/auth.js'
import { listUsers, listWards, saveWard } from '../controllers/wardRightsController.js'

/* MenuID of the "Wards Rights" page in HIMS_MENUS */
const WARDS_RIGHTS_PAGE = 340

const router = Router()

/* Logged-in users who have the Wards Rights page (Admin users always) */
router.use(requireLogin, requirePage(WARDS_RIGHTS_PAGE, 'Wards Rights'))

router.get('/users', listUsers)
router.get('/wards', listWards)
router.put('/wards', saveWard)

export default router