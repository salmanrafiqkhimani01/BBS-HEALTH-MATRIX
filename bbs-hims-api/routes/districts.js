import { Router } from 'express'
import { requireLogin, requirePage } from '../middleware/auth.js'
import {
  listProvinces,
  listCities,
  listDistricts,
  createDistrict,
  updateDistrict,
} from '../controllers/districtController.js'

/* MenuID of the "District Setup" page in HIMS_MENUS */
const DISTRICT_PAGE = 97

const router = Router()

/* Logged-in users who have the District Setup page (Admin users always) */
router.use(requireLogin, requirePage(DISTRICT_PAGE, 'District Setup'))

/* /provinces and /cities must come before /:code */
router.get('/provinces', listProvinces)
router.get('/cities', listCities)
router.get('/', listDistricts)
router.post('/', createDistrict)
router.put('/:code', updateDistrict)

export default router