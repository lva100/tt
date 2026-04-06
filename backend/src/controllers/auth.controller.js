import bcrypt from 'bcryptjs'
import { checkFileType, deleteFromDisk, saveToDisk } from '../lib/storage.js'
import { generateToken } from '../lib/utils.js'
import User from '../models/User.js'

export const signup = async (req, res) => {
	const { fullName, email, password } = req.body

	try {
		if (!fullName || !email || !password) {
			return res.status(400).json({ message: 'All fields are required' })
		}
		if (password.length < 6) {
			return res
				.status(400)
				.json({ message: 'Password must be at least 6 characters' })
		}
		//check email valid
		const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
		if (!emailRegex.test(email)) {
			return res.status(400).json({ message: 'Invalid email format' })
		}

		const user = await User.findOne({ email })
		if (user) return res.status(400).json({ message: 'Email already exists' })

		const salt = await bcrypt.genSalt(10)
		const hashedPassword = await bcrypt.hash(password, salt)

		const newUser = new User({
			fullName,
			email,
			password: hashedPassword,
		})

		if (newUser) {
			// before CR:
			generateToken(newUser._id, res)
			await newUser.save()

			res.status(201).json({
				_id: newUser._id,
				fullName: newUser.fullName,
				email: newUser.email,
				profilePic: newUser.profilePic,
			})
		} else {
			res.status(400).json({ message: 'Invalid user data' })
		}
	} catch (error) {
		console.log('Error in signup controller:', error)
		res.status(500).json({ message: 'Internal server error' })
	}
}

export const login = async (req, res) => {
	const { email, password } = req.body

	if (!email || !password) {
		return res.status(400).json({ message: 'Email and password are required' })
	}

	try {
		const user = await User.findOne({ email })
		if (!user) return res.status(400).json({ message: 'Invalid credentials' })

		const isPasswordCorrect = await bcrypt.compare(password, user.password)
		if (!isPasswordCorrect)
			return res.status(400).json({ message: 'Invalid credentials' })

		generateToken(user._id, res)

		res.status(200).json({
			_id: user._id,
			fullName: user.fullName,
			email: user.email,
			profilePic: user.profilePic,
		})
	} catch (error) {
		console.error('Error in login controller:', error)
		res.status(500).json({ message: 'Internal server error' })
	}
}

export const logout = async (_, res) => {
	res.cookie('jwt', '', { maxAge: 0 })
	res.status(200).json({ message: 'Logged out successfully' })
}

export const updateProfile = async (req, res) => {
	if (!req.file) {
		res.status(400).json({ message: 'No file in request' })
	}
	try {
		const check = await checkFileType(req.file.buffer)
		if (check.success !== true) {
			res
				.status(500)
				.json({ message: 'Only JPEG, PNG and GIF images are allowed!' })
		}
		const result = saveToDisk(req.file.originalname, req.file.buffer)
		if (result.status === 'error') {
			res.status(500).json({ message: result.message })
		}

		const userId = req.user._id

		const { profilePic } = await User.findById(userId)
		if (profilePic !== '') {
			const flag = deleteFromDisk(profilePic)

			if (!flag) res.status(500).json({ message: 'Internal server error' })
		}

		const updatedUser = await User.findByIdAndUpdate(
			userId,
			{ profilePic: result.message },
			{ new: true },
		).select('-password')

		res.status(200).json(updatedUser)
	} catch (error) {
		console.log('Error in update profile:', error)
		res.status(500).json({ message: 'Internal server error' })
	}
}
