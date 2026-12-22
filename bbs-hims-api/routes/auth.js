import { Router } from 'express'
import { requireLogin } from '../middleware/auth.js'
import { getLocations, login, me, menus, logout } from '../controllers/authController.js'

const router = Router()

/* Open: needed before the user is logged in */
router.get('/locations', getLocations)
router.post('/login', login)
router.post('/logout', logout)

/* /me checks the login cookie itself (401 when not logged in) */
router.get('/me', me)

/* Logged-in users only */
router.get('/menus', requireLogin, menus)

export default router