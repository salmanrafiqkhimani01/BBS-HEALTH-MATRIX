import { Router } from 'express'
import { requireLogin, requirePage } from '../middleware/auth.js'
import { listCatastros, createCatastro, updateCatastro, updateStatus } from '../controllers/catastroController.js'

/* MenuID of the "Catastrophe Management" page in HIMS_MENUS */
const CATASTRO_PAGE = 19

const router = Router()

/* Logged-in users who have the Catastrophe Management page (Admin users always) */
router.use(requireLogin, requirePage(CATASTRO_PAGE, 'Catastrophe Management'))

router.get('/', listCatastros)
router.post('/', createCatastro)
router.put('/:code', updateCatastro)
router.put('/:code/status', updateStatus)

export default router