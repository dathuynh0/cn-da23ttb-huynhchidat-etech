import Brand from '../models/Brand.js'
import {
    deleteImageFromCloudinary,
    uploadImageFromBuffer
} from '../middlewares/uploadMiddleware.js'
import toSlug from '../utils/toSlug.js'

const getAllBrand = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1
        const limit = 20
        const skip = (page - 1) * limit
        
        const [brands, total] = await Promise.all([
            await Brand.find()
            .sort({ name: 1 })
            .limit(limit)
            .skip(skip),
            Brand.countDocuments()
        ]) 

        return res.status(200).json({ brands, total: Math.ceil(total/limit) })
    } catch (error) {
        console.error('Lỗi khi gọi hàm getAllBrand: ', error.message)
        return res.status(500).json({ message: 'Lỗi server' })
    }
}

const getBrandByUser = async (req, res) => {
    try {
        const brands = await Brand.find({ status: 'active' })
        .sort({ name: 1 })

        return res.status(200).json({ brands })
    } catch (error) {
        console.error('Lỗi khi gọi hàm getBrandByUser: ', error.message)
        return res.status(500).json({ message: 'Lỗi server' })
    }
}

const createBrand = async (req, res) => {
    try {
        const { name, description } = req.body
        const file = req.file

        if (!name || !description || !file) {
            return res.status(400).json({ message: 'Vui lòng cung cấp đầy đủ thông tin' })
        }

        const existingBrand = await Brand.findOne({ name })
        if (existingBrand) {
            return res.status(400).json({ message: 'Thương hiệu đã tồn tại' })
        }

        const result = await uploadImageFromBuffer(file.buffer)
        const slug = toSlug(name)

        const brand = await Brand.create({
            name,
            description,
            logo: {
                url: result.secure_url,
                publicId: result.public_id
            },
            slug
        })

        return res.status(201).json({ message: 'Thương hiệu đã được tạo thành công', brand })
    } catch (error) {
        console.error('Lỗi khi gọi hàm createBrand: ', error.message)
        return res.status(500).json({ message: 'Lỗi server' })
    }
}

const updateBrand = async (req, res) => {
    try {
        const { brandId } = req.params
        const { name, description, status } = req.body
        const file = req.file

        const brand = await Brand.findById(brandId)
        if (!brand) {
            return res.status(404).json({ message: 'Không tìm thấy thương hiệu' })
        }

        if (file) {
            await deleteImageFromCloudinary(brand.logo.publicId)
            const result = await uploadImageFromBuffer(file.buffer)
            brand.logo = {
                url: result.secure_url,
                publicId: result.public_id
            }
        }

        if (name !== brand.name) {
            brand.slug = toSlug(name)
        }
        brand.name = name || brand.name
        brand.description = description || brand.description
        brand.status = status || brand.status
        await brand.save()

        return res.status(200).json({ message: 'Cập nhật thương hiệu thành công', brand })
    } catch (error) {
        console.error('Lỗi khi gọi hàm updateBrand: ', error.message)
        return res.status(500).json({ message: 'Lỗi server' })
    }
}

const updateStatusBrand = async (req, res) => {
    try {
        const { brandId } = req.params

        const brand = await Brand.findById(brandId)

        if (!brand) {
            return res.status(400).json({ message: 'Không tìm thấy thương hiệu' })
        }

        brand.status = brand.status === 'active' ? 'hidden' : 'active'
        await brand.save()

        return res.status(200).json({ message: 'Cập nhật trạng thái thành công', brand })
    } catch (error) {
        console.error('Lỗi khi gọi hàm updateStatusBrand: ', error.message)
        return res.status(500).json({ message: 'Lỗi server' })
    }
}

const deleteBrand = async (req, res) => {
    try {
        const { brandId } = req.params

        const brand = await Brand.findById(brandId)
        if (!brand) {
            return res.status(404).json({ message: 'Không tìm thấy thương hiệu' })
        }

        await deleteImageFromCloudinary(brand.logo.publicId)
        await brand.deleteOne()

        return res.status(200).json({ message: 'Xóa thành công thương hiệu', brand })
    } catch (error) {
        console.error('Lỗi khi gọi hàm deleteBrand: ', error.message)
        return res.status(500).json({ message: 'Lỗi server' })
    }
}

export {
    getAllBrand,
    getBrandByUser,
    createBrand,
    updateBrand,
    updateStatusBrand,
    deleteBrand
}