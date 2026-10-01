import multer from 'multer'
import { v2 as cloudinary } from 'cloudinary'

const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 1024 * 1024 * 5, // 5MB
    }
})

const uploadImageFromBuffer = (buffer, options) => {
    return new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream({
            folder: 'e_tech',
            resource_type: 'image',
            ...options
        }, (err, result) => {
            if (err) {
                reject(err)
            } else {
                resolve(result)
            }
        })

        uploadStream.end(buffer)
    })
}

export {
    upload,
    uploadImageFromBuffer
}