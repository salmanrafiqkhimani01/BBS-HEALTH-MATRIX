import { Router } from 'express'
import { requireLogin, requirePage } from '../middleware/auth.js'
import { listProvinces, createProvince, updateProvince } from '../controllers/provinceController.js'

/* MenuID of the "Province Setup" page in HIMS_MENUS (fill in the real MenuID; 0 = only Admin users can open it) */
const PROVINCE_PAGE = 0

const router = Router()

/* Logged-in users who have the Province Setup page (Admin users always) */
router.use(requireLogin, requirePage(PROVINCE_PAGE, 'Province Setup'))

router.get('/', listProvinces)
router.post('/', createProvince)
router.put('/:code', updateProvince)

export default router