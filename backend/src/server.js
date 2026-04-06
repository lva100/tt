import cookieParser from 'cookie-parser'
import dotenv from 'dotenv'
import express from 'express'
import path from 'path'

import { connectDB } from './lib/db.js'
import authRoutes from './routes/auth.route.js'
import messageRoutes from './routes/message.route.js'

dotenv.config()

const app = express()

const PORT = process.env.PORT || 3000

app.use(express.json()) //req.body
app.use(cookieParser())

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
