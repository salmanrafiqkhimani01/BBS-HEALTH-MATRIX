import { Router } from 'express'
import { requireLogin, requirePage } from '../middleware/auth.js'
import {
  getCounts,
  getLookups,
  getHistory,
  searchRecords,
  getRecord,
  createRecord,
  updateRecord,
} from '../controllers/emrController.js'

/* MenuID of the "E.M.R Registration - E.R" page in HIMS_MENUS (fill in from the query, 0 until then) */
const EMR_PAGE = 0

const router = Router()

/* Logged-in users who have the E.M.R Registration page (Admin users always) */
router.use(requireLogin, requirePage(EMR_PAGE, 'E.M.R Registration - E.R'))

router.get('/counts', getCounts)
router.get('/lookups', getLookups)
router.get('/history', getHistory)
router.get('/search', searchRecords)
router.get('/record', getRecord)
router.post('/', createRecord)
router.put('/', updateRecord)

export default router