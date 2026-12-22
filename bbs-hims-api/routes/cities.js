import { Router } from 'express'
import { requireLogin, requirePage } from '../middleware/auth.js'
import { listProvinces, listCities, createCity, updateCity } from '../controllers/cityController.js'

/* MenuID of the "City Setup" page in HIMS_MENUS */
const CITY_PAGE = 96

const router = Router()

/* Logged-in users who have the City Setup page (Admin users always) */
router.use(requireLogin, requirePage(CITY_PAGE, 'City Setup'))

/* /provinces must come before /:code */
router.get('/provinces', listProvinces)
router.get('/', listCities)
router.post('/', createCity)
router.put('/:code', updateCity)

export default router