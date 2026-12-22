import { Router } from 'express';
import { requireLogin, requirePage } from '../middleware/auth.js';
import {
  getCounts,
  getLookups,
  getPatients,
  getCertificate,
  createCertificate,
  updateCertificate,
} from '../controllers/birthCertificateController.js';

// MenuID of the Birth Certificate page (0 until sir gives the real MenuID)
const BIRTH_PAGE = 0;

const router = Router();

router.use(requireLogin, requirePage(BIRTH_PAGE, 'Birth Certificate'));

router.get('/counts', getCounts);
router.get('/lookups', getLookups);
router.get('/patients', getPatients);
router.get('/:bNo', getCertificate);
router.post('/', createCertificate);
router.put('/:bNo', updateCertificate);

export default router;