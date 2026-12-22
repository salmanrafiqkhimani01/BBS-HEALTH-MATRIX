import { Router } from 'express'
import { requireLogin, requirePage } from '../middleware/auth.js'
import { listBeds, createBed, updateBed, updateStatus } from '../controllers/bedController.js'

/* MenuID of the "Ward Bed Entry" page in HIMS_MENUS (fill in the real MenuID) */
const BED_ENTRY_PAGE = 0

const router = Router()

/* Logged-in users who have the Ward Bed Entry page (Admin users always) */
router.use(requireLogin, requirePage(BED_ENTRY_PAGE, 'Ward Bed Entry'))

router.get('/', listBeds)
router.post('/', createBed)
router.put('/:code', updateBed)
router.put('/:code/status', updateStatus)

export default router