import express from 'express'
import {
	login,
	logout,
	signup,
	updateProfile,
} from '../controllers/auth.controller.js'
import { storage } from '../lib/storage.js'
import { protectRoute } from '../middleware/auth.middleware.js'

const router = express.Router()

router.post('/signup', signup)
router.post('/login', login)
router.post('/logout', logout)

router.put(
	'/update-profile',
	protectRoute,
	storage.single('avatar'),
	updateProfile,
)

router.get('/check', protectRoute, (req, res) => res.status(200).json(req.user))

export default router
