import { useCallback, useEffect, useMemo, useState } from "react"
import type { ChangeEvent, FormEvent } from "react"
import { ImagePlus, Loader2, Pencil, Plus, Trash2 } from "lucide-react"
import { toast } from "sonner"

import api from "@/lib/axios"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { Switch } from "@/components/ui/switch"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"

type SlideStatus = "active" | "inactive"

interface Slide {
    _id: string
    title: string
    image: { url: string; publicId: string }
    link?: string
    displayOrder: number
    status: SlideStatus
    createdAt: string
}

interface SlideForm {
    title: string
    link: string
    displayOrder: string
    status: SlideStatus
}

const EMPTY_FORM: SlideForm = {
    title: "",
    link: "",
    displayOrder: "",
    status: "active",
}

const getErrorMessage = (error: unknown) => {
    const message = (error as { response?: { data?: { message?: string } } })
        ?.response?.data?.message
    return message ?? "Đã có lỗi xảy ra, vui lòng thử lại"
}

const SlideManagerPage = () => {
    const [slides, setSlides] = useState<Slide[]>([])
    const [loading, setLoading] = useState(true)
    const [statusFilter, setStatusFilter] = useState<"all" | SlideStatus>("all")

    // Dialog thêm / sửa
    const [dialogOpen, setDialogOpen] = useState(false)
    const [editing, setEditing] = useState<Slide | null>(null)
    const [form, setForm] = useState<SlideForm>(EMPTY_FORM)
    const [file, setFile] = useState<File | null>(null)
    const [preview, setPreview] = useState<string | null>(null)
    const [submitting, setSubmitting] = useState(false)

    // Dialog xác nhận xóa
    const [deleteTarget, setDeleteTarget] = useState<Slide | null>(null)
    const [deleting, setDeleting] = useState(false)

    const fetchSlides = useCallback(async () => {
        setLoading(true)
        try {
            const response = await api.get<{ slides: Slide[] }>("/admin/slides")
            setSlides(response.data.slides)
        } catch (error) {
            toast.error(getErrorMessage(error))
        } finally {
            setLoading(false)
        }
    }, [statusFilter])

    useEffect(() => {
        fetchSlides()
    }, [fetchSlides])

    // Giải phóng URL tạm của ảnh preview
    useEffect(() => {
        return () => {
            if (preview) URL.revokeObjectURL(preview)
        }
    }, [preview])

    const nextOrder = useMemo(
        () =>
            slides.length
                ? Math.max(...slides.map((slide) => slide.displayOrder)) + 1
                : 1,
        [slides]
    )

    const openCreate = () => {
        setEditing(null)
        setForm({ ...EMPTY_FORM, displayOrder: String(nextOrder) })
        setFile(null)
        setPreview(null)
        setDialogOpen(true)
    }

    const openEdit = (slide: Slide) => {
        setEditing(slide)
        setForm({
            title: slide.title,
            link: slide.link ?? "",
            displayOrder: String(slide.displayOrder),
            status: slide.status,
        })
        setFile(null)
        setPreview(null)
        setDialogOpen(true)
    }

    const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
        const selected = event.target.files?.[0]
        if (!selected) return

        if (!selected.type.startsWith("image/")) {
            toast.error("Vui lòng chọn file ảnh")
            return
        }
        setFile(selected)
        setPreview(URL.createObjectURL(selected))
    }

    const handleSubmit = async (event: FormEvent) => {
        event.preventDefault()

        const title = form.title.trim()
        const link = form.link.trim()
        const order = Number(form.displayOrder)

        if (!title || !link || form.displayOrder === "") {
            toast.error("Hãy điền đầy đủ thông tin")
            return
        }
        if (!Number.isInteger(order) || order < 0) {
            toast.error("Vị trí phải là số nguyên không âm")
            return
        }
        if (!editing && !file) {
            toast.error("Hãy chọn ảnh cho slide")
            return
        }

        const body = new FormData()
        body.append("title", title)
        body.append("link", link)
        body.append("displayOrder", String(order))
        body.append("status", form.status)
        if (file) body.append("image", file)
        if (editing) {
            body.append("id", editing._id)
        }

        setSubmitting(true)
        try {
            if (editing) {
                await api.put(`/admin/slides`, body)
                toast.success("Cập nhật slide thành công")
            } else {
                await api.post("/admin/slides", body)
                toast.success("Tạo slide thành công")
            }
            setDialogOpen(false)
            fetchSlides()
        } catch (error) {
            toast.error(getErrorMessage(error))
        } finally {
            setSubmitting(false)
        }
    }

    const handleToggleStatus = async (slide: Slide) => {
        const id = slide._id
        const status: SlideStatus = slide.status === "active" ? "inactive" : "active"

        // Cập nhật giao diện trước, lỗi thì hoàn lại
        setSlides((prev) =>
            prev.map((item) => (item._id === slide._id ? { ...item, status } : item))
        )
        try {
            await api.put(`/admin/slides/`, { id, status })
        } catch (error) {
            setSlides((prev) =>
                prev.map((item) =>
                    item._id === slide._id ? { ...item, status: slide.status } : item
                )
            )
            toast.error(getErrorMessage(error))
        }
    }

    const handleDelete = async () => {
        if (!deleteTarget) return

        setDeleting(true)
        try {
            await api.delete(`/admin/slides/${deleteTarget._id}`)
            toast.success("Xóa slide thành công")
            setSlides((prev) => prev.filter((item) => item._id !== deleteTarget._id))
            setDeleteTarget(null)
        } catch (error) {
            toast.error(getErrorMessage(error))
        } finally {
            setDeleting(false)
        }
    }

    const imageToShow = preview ?? editing?.image.url ?? null

    return (
        <section className="space-y-6 p-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-xl font-semibold tracking-tight">
                        Quản lý slide
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        Các slide hiển thị ở banner trang chủ, sắp xếp theo vị trí tăng dần.
                    </p>
                </div>

                <div className="flex items-center gap-3">
                    <Button onClick={openCreate}>
                        <Plus className="mr-2 size-4" />
                        Thêm slide
                    </Button>
                </div>
            </div>

            <div className="rounded-lg border">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead className="w-20">Vị trí</TableHead>
                            <TableHead className="w-44">Ảnh</TableHead>
                            <TableHead>Tiêu đề</TableHead>
                            <TableHead>Liên kết</TableHead>
                            <TableHead className="w-32">Trạng thái</TableHead>
                            <TableHead className="w-28 text-right">Thao tác</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {loading ? (
                            Array.from({ length: 4 }).map((_, index) => (
                                <TableRow key={index}>
                                    <TableCell><Skeleton className="h-4 w-8" /></TableCell>
                                    <TableCell><Skeleton className="h-16 w-36" /></TableCell>
                                    <TableCell><Skeleton className="h-4 w-48" /></TableCell>
                                    <TableCell><Skeleton className="h-4 w-40" /></TableCell>
                                    <TableCell><Skeleton className="h-6 w-20" /></TableCell>
                                    <TableCell><Skeleton className="ml-auto h-8 w-20" /></TableCell>
                                </TableRow>
                            ))
                        ) : slides.length === 0 ? (
                            <TableRow>
                                <TableCell
                                    colSpan={6}
                                    className="h-32 text-center text-muted-foreground"
                                >
                                    Chưa có slide nào. Bấm "Thêm slide" để tạo slide đầu tiên.
                                </TableCell>
                            </TableRow>
                        ) : (
                            slides.map((slide) => (
                                <TableRow key={slide._id}>
                                    <TableCell className="font-medium">
                                        {slide.displayOrder}
                                    </TableCell>
                                    <TableCell>
                                        <img
                                            src={slide.image.url}
                                            alt={slide.title}
                                            className="h-16 w-36 rounded-md border object-cover"
                                        />
                                    </TableCell>
                                    <TableCell className="max-w-xs truncate font-medium">
                                        {slide.title}
                                    </TableCell>
                                    <TableCell className="max-w-xs truncate text-muted-foreground">
                                        {slide.link}
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-2">
                                            <Switch
                                                checked={slide.status === "active"}
                                                onCheckedChange={() => handleToggleStatus(slide)}
                                                aria-label="Bật tắt hiển thị slide"
                                            />
                                        </div>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            onClick={() => openEdit(slide)}
                                            aria-label="Sửa slide"
                                        >
                                            <Pencil className="size-4" />
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            onClick={() => setDeleteTarget(slide)}
                                            aria-label="Xóa slide"
                                        >
                                            <Trash2 className="size-4 text-destructive" />
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>

            {/* Dialog thêm / sửa */}
            <Dialog
                open={dialogOpen}
                onOpenChange={(open) => !submitting && setDialogOpen(open)}
            >
                <DialogContent className="sm:max-w-lg">
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <DialogHeader>
                            <DialogTitle>
                                {editing ? "Sửa slide" : "Thêm slide"}
                            </DialogTitle>
                            <DialogDescription>
                                {editing
                                    ? "Để trống ảnh nếu bạn muốn giữ ảnh hiện tại."
                                    : "Điền thông tin và chọn ảnh cho slide mới."}
                            </DialogDescription>
                        </DialogHeader>

                        <div className="space-y-2">
                            <Label>Ảnh slide</Label>
                            <label
                                htmlFor="slide-image"
                                className="flex aspect-[16/6] cursor-pointer items-center justify-center overflow-hidden rounded-md border border-dashed bg-muted/40 hover:bg-muted"
                            >
                                {imageToShow ? (
                                    <img
                                        src={imageToShow}
                                        alt="Ảnh slide"
                                        className="size-full object-cover"
                                    />
                                ) : (
                                    <span className="flex flex-col items-center gap-1 text-sm text-muted-foreground">
                                        <ImagePlus className="size-6" />
                                        Chọn ảnh
                                    </span>
                                )}
                            </label>
                            <Input
                                id="slide-image"
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={handleFileChange}
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="slide-title">Tiêu đề</Label>
                            <Input
                                id="slide-title"
                                value={form.title}
                                onChange={(e) => setForm({ ...form, title: e.target.value })}
                                placeholder="Ví dụ: Khuyến mãi mùa hè"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="slide-link">Liên kết</Label>
                            <Input
                                id="slide-link"
                                value={form.link}
                                onChange={(e) => setForm({ ...form, link: e.target.value })}
                                placeholder="/khuyen-mai hoặc https://..."
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="slide-order">Vị trí hiển thị</Label>
                                <Input
                                    id="slide-order"
                                    type="number"
                                    min={0}
                                    value={form.displayOrder}
                                    onChange={(e) =>
                                        setForm({ ...form, displayOrder: e.target.value })
                                    }
                                />
                            </div>

                            <div className="space-y-2">
                                <Label>Trạng thái</Label>
                                <Select
                                    value={form.status}
                                    onValueChange={(value) =>
                                        setForm({ ...form, status: value as SlideStatus })
                                    }
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="active">Hiện</SelectItem>
                                        <SelectItem value="inactive">Ẩn</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                disabled={submitting}
                                onClick={() => setDialogOpen(false)}
                            >
                                Hủy
                            </Button>
                            <Button type="submit" disabled={submitting}>
                                {submitting && <Loader2 className="mr-2 size-4 animate-spin" />}
                                {editing ? "Lưu thay đổi" : "Tạo slide"}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Xác nhận xóa */}
            <AlertDialog
                open={!!deleteTarget}
                onOpenChange={(open) => !open && !deleting && setDeleteTarget(null)}
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Xóa slide này?</AlertDialogTitle>
                        <AlertDialogDescription>
                            Slide "{deleteTarget?.title}" và ảnh của nó sẽ bị xóa vĩnh viễn,
                            không thể khôi phục.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel disabled={deleting}>Hủy</AlertDialogCancel>
                        <AlertDialogAction
                            variant={'ghost'}
                            disabled={deleting}
                            onClick={(e) => {
                                e.preventDefault()
                                handleDelete()
                            }}
                            className="bg-red-100 text-red-800"
                        >
                            {deleting && <Loader2 className="mr-2 size-4 animate-spin" />}
                            Xóa slide
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </section>
    )
}

export default SlideManagerPage