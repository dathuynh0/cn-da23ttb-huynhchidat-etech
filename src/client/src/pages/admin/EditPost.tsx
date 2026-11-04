import { useEffect, useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb"
import { Button } from "@/components/ui/button"
import Editor from "@/components/ui/editor"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"
import { Textarea } from "@/components/ui/textarea"
import { usePostStore } from "@/stores/usePostStore"
import { Controller, useForm } from "react-hook-form"
import { ArrowLeft, RefreshCwIcon } from "lucide-react"
import { Switch } from "@/components/ui/switch"
import { NativeSelect, NativeSelectOptGroup, NativeSelectOption } from "@/components/ui/native-select"

interface EditProps {
    title: string;
    content: string;
    status: string;
    tags: string;
    thumbnail: FileList | null
}

const EditPost = () => {
    const { id } = useParams<{ id: string }>()
    const navigate = useNavigate()

    const { register, handleSubmit, reset, control, watch } = useForm<EditProps>({
        defaultValues: {
            title: '',
            content: '',
            status: '',
            tags: '',
            thumbnail: null,
        }
    })
    const post = usePostStore(s => s.posts.find(p => p._id === id))

    const { postLoading, updatePost } = usePostStore()
    const [currentThumbnail, setCurrentThumbnail] = useState<string>('')

    useEffect(() => {
        if (!id) return
        
        if (post) {
            reset({
                title: post.title,
                content: post.content,
                status: post.status,
                tags: Array.isArray(post.tags) ? post.tags.join(', ') : post.tags ?? '',
                thumbnail: null,
            })
            setCurrentThumbnail(post.thumbnail.url)
        }
    }, [id, reset])

    // Xem trước ảnh mới nếu người dùng chọn file
    const newThumbnail = watch('thumbnail')
    const previewUrl = newThumbnail && newThumbnail.length > 0
        ? URL.createObjectURL(newThumbnail[0])
        : currentThumbnail

    const onSubmit = async (data: EditProps) => {
        if (!id) return
        const { title, content, status, thumbnail, tags } = data
        const success = await updatePost(id, title, content, status, thumbnail, tags)

        if (success) {
            navigate('/admin/posts')
        }
    }

    if (postLoading) {
        return (
            <div className="min-h-[90vh] flex items-center justify-center">
                <Spinner/> Đang xử lý ...
            </div>
        )
    }

    return (
        <section className="p-4 space-y-4">
            <Breadcrumb>
                <BreadcrumbList>
                    <BreadcrumbItem>
                        <BreadcrumbLink href="/admin">
                            Quản trị
                        </BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator/>
                    <BreadcrumbItem>
                        <BreadcrumbLink href="/admin/posts">
                            Quản lý bài viết
                        </BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator/>
                    <BreadcrumbItem>
                        <BreadcrumbPage>
                            Chỉnh sửa bài viết
                        </BreadcrumbPage>
                    </BreadcrumbItem>
                </BreadcrumbList>
            </Breadcrumb>

            <h1 className="font-bold text-lg">Chỉnh sửa bài viết</h1>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div className="flex items-center gap-4">
                    <Field>
                        <FieldLabel htmlFor="title">Tiêu đề <span className="text-red-600">*</span></FieldLabel>
                        <Input id="title" {...register('title')} placeholder="Tiêu đề bài viết"/>
                    </Field>
                    <Field>
                        <FieldLabel>Trạng thái bài viết</FieldLabel>
                        <NativeSelect {...register('status')}>
                            <NativeSelectOption value=''>- Trạng thái bài viết -</NativeSelectOption>
                            <NativeSelectOption value='active'>Công khai</NativeSelectOption>
                            <NativeSelectOption value='hidden'>Ẩn bài viết</NativeSelectOption>
                        </NativeSelect> 
                    </Field>
                </div>
                <Field>
                    <FieldLabel htmlFor="tags">Tags (Mỗi tag cách nhau dấu phẩy) <span className="text-red-600">*</span></FieldLabel>
                    <Textarea id="tags" {...register('tags')} placeholder="Vd: Iphone 17, Tim Cook, ..."/>
                </Field>
                <Field>
                    <FieldLabel htmlFor="thumbnail">Hình ảnh đại diện</FieldLabel>
                    {previewUrl && (
                        <img
                            src={previewUrl}
                            alt="Ảnh đại diện"
                            className="size-20 rounded-md border object-cover"
                        />
                    )}
                    <Input id="thumbnail" {...register('thumbnail')} type="file" accept="image/*"/>
                    <p className="text-xs text-muted-foreground">
                        Để trống nếu muốn giữ ảnh hiện tại.
                    </p>
                </Field>
                <Field>
                    <FieldLabel>Nội dung chi tiết <span className="text-red-600">*</span></FieldLabel>
                    <Controller
                        name="content"
                        control={control}
                        render={({ field }) => (
                            <Editor
                                value={field.value ?? ""}
                                onChange={field.onChange}
                                onBlur={field.onBlur}
                            />
                        )}
                    />
                </Field>

                <div className="flex items-center gap-3">
                    <Button
                        variant='outline'
                        onClick={() => navigate('/admin/posts')}
                    >
                        <ArrowLeft/> Quay lại trang trước
                    </Button>
                    <Button
                        type="submit"
                        title='Cập nhật'
                        variant='ghost'
                        className='bg-blue-900 text-white'
                    >
                        Cập nhật bài viết
                    </Button>
                </div>
            </form>
        </section>
    )
}

export default EditPost