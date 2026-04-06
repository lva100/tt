import { fileTypeFromBuffer } from 'file-type'
import fs from 'fs'
import multer from 'multer'
import path from 'path'
import { __dirname } from '../lib/utils.js'

/*const diskStorage = multer.diskStorage({
	destination: (req, file, cb) => cb(null, 'uploads'), // Folder location
	filename: (req, file, cb) => {
		const uniqueSuffix = Date.now() + '_' + Math.round(Math.random() * 1e9)
		cb(null, uniqueSuffix + '-' + file.originalname)
	},
})*/
export const saveToDisk = (originalFilename, fileBuffer) => {
	if (!fs.existsSync('uploads')) {
		fs.mkdirSync('uploads')
	}
	try {
		const fileName = `${Date.now()}-${originalFilename}`
		const filePath = path.join(__dirname, '../..', 'uploads', fileName)
		fs.writeFileSync(filePath, fileBuffer)

		return {
			success: true,
			message: `uploads/${fileName}`,
		}
	} catch (error) {
		console.log(error)
		return {
			success: false,
			message: 'Failed to save file in to storage',
		}
	}
}

export const deleteFromDisk = fileName => {
	const oldAvatarFile = path.join(__dirname, '../..', fileName)
	console.log('Delete file: ', oldAvatarFile)
	try {
		fs.unlinkSync(oldAvatarFile)
		return true
	} catch (error) {
		console.log(error)
		return false
	}
}

export const checkFileType = async fileBuffer => {
	try {
		if (!fileBuffer) {
			return {
				success: false,
				message: 'Buffer is empty',
			}
		}

		const buffer = fileBuffer
		const type = await fileTypeFromBuffer(buffer)
		const allowedMimes = ['image/jpeg', 'image/png', 'image/gif']

		if (type && allowedMimes.includes(type.mime)) {
			return {
				success: true,
				message: 'Ok',
			}
		} else {
			return {
				success: false,
				message: 'Only JPEG, PNG and GIF images are allowed!',
			}
		}
	} catch (error) {
		return {
			success: false,
			message: error, //'Internal server error',
		}
	}
}

const memStorage = multer.memoryStorage()

const fileFilter = (req, file, cb) => {
	if (!file.originalname) {
		return cb(new Error('No file name'), false)
	}
	cb(null, true)
}

/*const fileFilter = async (req, file, cb) => {
	try {
		console.log(file)
		const buffer = file.buffer
		const type = await fileTypeFromBuffer(buffer)

		const allowedMimes = ['image/jpeg', 'image/png', 'image/gif']

		if (type && allowedMimes.includes(type.mime)) {
			cb(null, true)
		} else {
			cb(new Error('Only JPEG, PNG and GIF images are allowed!'), false)
		}
	} catch (error) {
		cb(error, false)
	}
}*/

export const storage = multer({
	storage: memStorage,
	fileFilter: fileFilter,
	limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB limit
})
