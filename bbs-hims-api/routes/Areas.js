import { Router } from 'express'
import { requireLogin, requirePage } from '../middleware/auth.js'
import {
  listDistricts,
  listAreas,
  createArea,
  updateArea,
  updateStatus,
} from '../controllers/areaController.js'

/* MenuID of the "Area Setup" page in HIMS_MENUS (fill in from the query, 0 until then) */
const AREA_PAGE = 0

const router = Router()

/* Logged-in users who have the Area Setup page (Admin users always) */
router.use(requireLogin, requirePage(AREA_PAGE, 'Area Setup'))

/* /districts must come before /:code */
router.get('/districts', listDistricts)
router.get('/', listAreas)
router.post('/', createArea)
router.put('/:code', updateArea)
router.put('/:code/status', updateStatus)

export default router