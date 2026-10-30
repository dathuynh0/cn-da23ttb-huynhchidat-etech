import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb"
import { Button } from "@/components/ui/button"
import Editor from "@/components/ui/editor"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"
import { Textarea } from "@/components/ui/textarea"
import { usePostStore } from "@/stores/usePostStore"
import { RefreshCwIcon } from "lucide-react"
import { Controller, useForm } from "react-hook-form"

interface CreateProps {
    title: string;
    content: string;
    tags: string;
    thumbnail: FileList | null
}

const CreatePost = () => {
    const { register, handleSubmit, reset, control } = useForm<CreateProps>({
        defaultValues: {
            title: '',
            content: '',
            tags: '',
            thumbnail: null,
        }
    })

    const { createPost, postLoading } = usePostStore()

    const onSubmit = async (data: CreateProps) => {
        const { title, content, thumbnail, tags } = data
        const success = await createPost(title, content, thumbnail, tags)

        if (success) {
            reset()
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
                            Tạo bài viết
                        </BreadcrumbPage>
                    </BreadcrumbItem>
                </BreadcrumbList>
            </Breadcrumb>

            <h1 className="font-bold text-lg">Tạo bài viết</h1>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <Field>
                    <FieldLabel htmlFor="title">Tiêu đề <span className="text-red-600">*</span></FieldLabel>
                    <Input id="title" {...register('title')} placeholder="Tiêu đề bài viết"/>
                </Field>
                <Field>
                    <FieldLabel htmlFor="tags">Tags (Mỗi tag cách nhau dấu phẩy) <span className="text-red-600">*</span></FieldLabel>
                        <Textarea id="tags" {...register('tags')} placeholder="Vd: Iphone 17, Tim Cook, ..."/>
                </Field>
                <Field>
                    <FieldLabel htmlFor="thumbnail">Hình ảnh đại diện <span className="text-red-600">*</span></FieldLabel>
                    <Input id="thumbnail" {...register('thumbnail')} type="file" accept="image/*"/>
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
                    >
                        <RefreshCwIcon/> Đặt lại giá trị
                    </Button>
                    <Button
                        type="submit"
                        title='Tạo bài viết mới'
                        variant='ghost'
                        className='bg-blue-900 text-white'
                    >
                        Tạo bài viết
                    </Button>
                </div>
            </form>
        </section>
    )
}


export default CreatePost