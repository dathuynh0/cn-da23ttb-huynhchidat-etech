import multer from 'multer'
import { v2 as cloudinary } from 'cloudinary'

const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 1024 * 1024 * 2, // 2MB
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

const deleteImageFromCloudinary = async (publicId) => {
    try {
        await cloudinary.uploader.destroy(publicId)
    } catch (error) {
        console.error('Lỗi khi xóa ảnh từ Cloudinary: ', error)
        throw new Error('Lỗi khi xóa ảnh từ Cloudinary')
    }
}

export {
    upload,
    uploadImageFromBuffer,
    deleteImageFromCloudinary
}