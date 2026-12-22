import { Router } from 'express'
import { requireLogin, requirePage } from '../middleware/auth.js'
import { listSetup, listRates, saveRates } from '../controllers/serviceChargeController.js'

/* MenuID of the "Service Charges" page in HIMS_MENUS (fill in the real MenuID) */
const SERVICE_CHARGES_PAGE = 0

const router = Router()

/* Logged-in users who have the Service Charges page (Admin users always) */
router.use(requireLogin, requirePage(SERVICE_CHARGES_PAGE, 'Service Charges'))

router.get('/', listSetup)
router.get('/rates', listRates)
router.put('/', saveRates)

export default router