import { Router } from 'express'
import { requireLogin, requirePage } from '../middleware/auth.js'
import {
  getCounts,
  getPatients,
  getCertificates,
  createCertificate,
  updateCertificate,
} from '../controllers/deathCertificateController.js'

/* MenuID of the "Death Certificate" page in HIMS_MENUS (18 in every location) */
const DEATH_PAGE = 18

const router = Router()

/* Logged-in users who have the Death Certificate page (Admin users always) */
router.use(requireLogin, requirePage(DEATH_PAGE, 'Death Certificate'))

router.get('/counts', getCounts)
router.get('/patients', getPatients)
router.get('/', getCertificates)
router.post('/', createCertificate)
router.put('/', updateCertificate)

export default router