import { useCategoryStore } from "@/stores/useCategoryStore"
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "../../components/ui/breadcrumb"
import { Field, FieldLabel } from "../../components/ui/field"
import { Input } from "../../components/ui/input"
import { NativeSelect, NativeSelectOption } from "../../components/ui/native-select"
import { useEffect } from "react"
import { useForm } from "react-hook-form"
import { Textarea } from "../../components/ui/textarea"
import { Button } from "../../components/ui/button"
import { Spinner } from "../../components/ui/spinner"

interface CategoryForm {
    name: string;
    parentId: string;
    description: string;
    image: FileList | null;
}

const CreateCategory = () => {
    const { categories, getCategoriesUser, categoryLoading } = useCategoryStore()
    const createCategory = useCategoryStore.getState().createCategory

    // state
    const { register, handleSubmit, reset } = useForm<CategoryForm>({
        defaultValues: {
            name: '',
            parentId: '',
            description: '',
            image: null
        }
    })

    const onSubmit = async (data: CategoryForm) => {
        const { name, description, parentId, image } = data
        
        await createCategory(name, description, parentId, image)
        reset()
    }
    
    useEffect(() => {
        getCategoriesUser()
    }, [])

    if (categoryLoading) {
        return (
            <div className="h-full flex items-center justify-center">
                <Spinner /> {" "} Đang xử lý...
            </div>
        )
    }

    return (
        <section className="p-4">
            <Breadcrumb>
                <BreadcrumbList>
                    <BreadcrumbItem>
                        <BreadcrumbLink href="/admin">
                            Quản trị
                        </BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                        <BreadcrumbLink href="/admin/categories">
                            Quản lý danh mục
                        </BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                        <BreadcrumbPage>Tạo danh mục</BreadcrumbPage>
                    </BreadcrumbItem>
                </BreadcrumbList>
            </Breadcrumb>

            <h1 className="text-lg font-bold pt-4">Tạo danh mục</h1>

            <form onSubmit={handleSubmit(onSubmit)} className="py-6 space-y-3">
                <div className="flex items-center gap-4">
                    <Field>
                        <FieldLabel htmlFor="categoryName">Tên danh mục<span className="text-red-600">*</span></FieldLabel>
                        <Input {...register('name')} id="categoryName" type="text" placeholder="Tên danh mục" required/>
                    </Field>
                    <Field>
                        <FieldLabel htmlFor="parent">Chọn danh mục cha</FieldLabel>
                        <NativeSelect id="parent" {...register('parentId')}>
                            <NativeSelectOption value="">- Chọn danh mục cha -</NativeSelectOption>
                            {
                                categories?.map((c) => {
                                    return (
                                        <NativeSelectOption key={c._id} value={c._id}>
                                            {c.name}
                                        </NativeSelectOption>
                                    )
                                })
                            }
                        </NativeSelect>
                    </Field>
                </div>
                <Field>
                    <FieldLabel htmlFor="image">Hình ảnh đại diện cho danh mục<span className="text-red-600">*</span></FieldLabel>
                    <Input id="image" type="file" accept="image/*" {...register('image')} />
                </Field>
                <Field>
                    <FieldLabel htmlFor="description">Mô tả<span className="text-red-600">*</span></FieldLabel>
                    <Textarea {...register('description')} id="description" placeholder="Mô tả cho danh mục..." />
                </Field>

                <div className="flex items-center gap-2">
                    <Button
                        variant={'ghost'}
                        type="reset"
                        className={`text-red-700 bg-red-100`}
                    >
                        Hủy
                    </Button>
                    <Button
                        variant={'ghost'}
                        type='submit'
                        className={`text-white bg-blue-900`}
                    >
                        Tạo danh mục
                    </Button>
                </div>
            </form>
        </section>
    )
}

export default CreateCategory