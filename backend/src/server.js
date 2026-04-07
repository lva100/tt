import cookieParser from 'cookie-parser'
import cors from 'cors'
import dotenv from 'dotenv'
import express from 'express'
import path from 'path'
import { ENV } from './lib/env.js'

import { rateLimit } from 'express-rate-limit'
import { connectDB } from './lib/db.js'
import authRoutes from './routes/auth.route.js'
import messageRoutes from './routes/message.route.js'

dotenv.config()

const app = express()

const PORT = process.env.PORT || 3000

const limiter = rateLimit({
	windowMs: 1 * 60 * 1000, // 1 minutes
	limit: 10, // each IP can make up to 10 requests per `windowsMs` (1 minute)
	// message: 'Too many requests from this IP, please try again later.',
	standardHeaders: true, // add the `RateLimit-*` headers to the response
	legacyHeaders: false, // remove the `X-RateLimit-*` headers from the response
})

app.use(express.json({ limit: '10MB' })) //req.body

app.use(cookieParser())
app.use(cors({ origin: ENV.CLIENT_URL, credentials: true }))
app.use(limiter)

app.use('/api/auth', authRoutes)
app.use('/api/messages', messageRoutes)

//make ready for deployment
if (process.env.NODE_ENV === 'production') {
	app.use(express.static(path.join(__dirname, '../frontend/dist')))

	app.get('*', (_, res) => {
		res.send(path.join(__dirname, '../frontend', 'dist', 'index.html'))
	})
}

app.listen(PORT, () => {
	console.log(`Server running on port ${PORT}`)
	connectDB()
})
