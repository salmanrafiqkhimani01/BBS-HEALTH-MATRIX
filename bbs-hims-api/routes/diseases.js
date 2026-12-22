import { Router } from 'express'
import { requireLogin, requirePage } from '../middleware/auth.js'
import { listDiseases, createDisease, updateDisease, updateStatus } from '../controllers/diseaseController.js'

/* MenuID of the "Disease Management" page in HIMS_MENUS */
const DISEASE_PAGE = 24

const router = Router()

/* Logged-in users who have the Disease Management page (Admin users always) */
router.use(requireLogin, requirePage(DISEASE_PAGE, 'Disease Management'))

router.get('/', listDiseases)
router.post('/', createDisease)
router.put('/:code', updateDisease)
router.put('/:code/status', updateStatus)

export default router