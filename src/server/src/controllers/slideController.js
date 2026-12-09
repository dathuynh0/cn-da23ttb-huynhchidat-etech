import mongoose from "mongoose"
import Slide from "../models/Slide.js"
import { 
    uploadImageFromBuffer,
    deleteImageFromCloudinary
} from "../middlewares/uploadMiddleware.js"


const getSlideHomePage = async (req, res) => {
    try {
        const slides = await Slide.find({ status: 'active' })

        return res.status(200).json({ slides })
    } catch (error) {
        console.error(error.message)
        return res.status(500).json({ message: 'Lỗi server' })
    }
}

// admin
// GET /slides?status=active
const getSlides = async (req, res) => {
    try {
        const { status } = req.query
        const filter = {}
        if (status) filter.status = status

        const slides = await Slide.find(filter).sort({ displayOrder: 1, createdAt: -1 })

        return res.status(200).json({ slides })
    } catch (error) {
        console.error(error.message)
        return res.status(500).json({ message: 'Lỗi server' })
    }
}

// POST /slides
const createSlide = async (req, res) => {
    let uploaded = null
    try {
        const file = req.file
        const { title, link, displayOrder, status } = req.body

        if (!file || !title || !link || displayOrder === undefined || displayOrder === '') {
            return res.status(400).json({ message: 'Hãy điền đầy đủ thông tin' })
        }

        const existing = await Slide.findOne({ displayOrder })
        if (existing) {
            return res.status(400).json({ message: 'Vị trí đã có' })
        }

        uploaded = await uploadImageFromBuffer(file.buffer)

        const slide = await Slide.create({
            title,
            link,
            displayOrder,
            image: {
                url: uploaded.secure_url,
                publicId: uploaded.public_id,
            },
        })

        return res.status(201).json({ message: 'Tạo slide thành công', slide })
    } catch (error) {
        // Tạo DB lỗi thì xóa ảnh vừa upload để tránh ảnh rác
        if (uploaded?.public_id) await deleteImageFromCloudinary(uploaded.public_id)
        console.error(error.message)
        return res.status(500).json({ message: 'Lỗi server' })
    }
}

const updateStatusSlide = async (req, res) => {
    try {
        const { status, slideId } = req.body

        const slide = await Slide.findById(slideId)

        slide.status = status
        await slide.save()

        return res.status(200).json({ message: 'Cập nhật trạng thái thành công' })
    } catch (error) {
        console.error(error.message)
        return res.status(500).json({ message: 'Lỗi server' })
    }
}

// PUT /slides/:id
const updateSlide = async (req, res) => {
    let uploaded = null
    try {
        const file = req.file
        const { id, title, link, displayOrder, status } = req.body

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({ message: 'ID không hợp lệ' })
        }

        const slide = await Slide.findById(id)
        if (!slide) {
            return res.status(404).json({ message: 'Không tìm thấy slide' })
        }

        if (displayOrder !== undefined && displayOrder !== '') {
            const existing = await Slide.findOne({ displayOrder, _id: { $ne: id } })
            if (existing) {
                return res.status(400).json({ message: 'Vị trí đã có' })
            }
            slide.displayOrder = displayOrder
        }

        if (title) slide.title = title
        if (link) slide.link = link
        if (status) {
            if (!['active', 'inactive'].includes(status)) {
                return res.status(400).json({ message: 'Trạng thái không hợp lệ' })
            }
            slide.status = status
        }

        const oldPublicId = slide.image.publicId

        if (file) {
            uploaded = await uploadImageFromBuffer(file.buffer)
            slide.image = {
                url: uploaded.secure_url,
                publicId: uploaded.public_id,
            }
        }

        await slide.save()

        // Lưu thành công mới xóa ảnh cũ
        if (uploaded) await deleteImageFromCloudinary(oldPublicId)

        return res.status(200).json({ message: 'Cập nhật slide thành công', slide })
    } catch (error) {
        if (uploaded?.public_id) await deleteImageFromCloudinary(uploaded.public_id)
        console.error(error.message)
        return res.status(500).json({ message: 'Lỗi server' })
    }
}

// DELETE /slides/:id
const deleteSlide = async (req, res) => {
    try {
        const { slideId } = req.params
        if (!mongoose.isValidObjectId(slideId)) {
            return res.status(400).json({ message: 'ID không hợp lệ' })
        }

        const slide = await Slide.findByIdAndDelete(slideId)
        if (!slide) {
            return res.status(404).json({ message: 'Không tìm thấy slide' })
        }

        await deleteImageFromCloudinary(slide.image.publicId)

        return res.status(200).json({ message: 'Xóa slide thành công' })
    } catch (error) {
        console.error(error.message)
        return res.status(500).json({ message: 'Lỗi server' })
    }
}

export { 
    getSlideHomePage,
    // admin
    getSlides,
    createSlide, 
    updateStatusSlide,
    updateSlide, 
    deleteSlide 
}