import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "../../components/ui/breadcrumb"
import { Field, FieldLabel } from "../../components/ui/field"
import { Input } from "../../components/ui/input"
import { NativeSelect, NativeSelectOption } from "../../components/ui/native-select"
import { useEffect } from "react"
import { useForm } from "react-hook-form"
import { Textarea } from "../../components/ui/textarea"
import { Button } from "../../components/ui/button"
import { Spinner } from "../../components/ui/spinner"
import { useBrandStore } from "@/stores/useBrandStore"

interface CreateBrandProps {
    name: string,
    description: string,
    logo: FileList | null
}

const CreateBrand = () => {
    const { brandLoading, createBrand } = useBrandStore()
    const { register, handleSubmit, reset } = useForm<CreateBrandProps>({
        defaultValues: {
            name: '',
            description: '',
            logo: null
        }
    })
    

    const onSubmit = (data: CreateBrandProps) => {
        const { name, description, logo } = data

        createBrand(name, description, logo)
        reset()
    }

    if (brandLoading) {
        return (
            <div className="min-h-[90%] z-20 flex items-center justify-center">
                <Spinner /> Đang tải dữ liệu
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
                        <BreadcrumbLink href="/admin/brands">
                            Quản lý thương hiệu
                        </BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                        <BreadcrumbPage>Thêm thương hiệu mới</BreadcrumbPage>
                    </BreadcrumbItem>
                </BreadcrumbList>
            </Breadcrumb>

            <h1 className="text-lg font-bold pt-4">Thêm thương hiệu</h1>

            <form onSubmit={handleSubmit(onSubmit)} className="py-6 space-y-3">
                <div className="flex items-center gap-4">
                    <Field>
                        <FieldLabel htmlFor="brandName">Tên thương hiệu<span className="text-red-600">*</span></FieldLabel>
                        <Input {...register('name')} id="brandName" type="text" placeholder="Tên thương hiệu" required/>
                    </Field>
                </div>
                <Field>
                    <FieldLabel htmlFor="logo">Logo của thương hiệu<span className="text-red-600">*</span></FieldLabel>
                    <Input id="logo" type="file" accept="image/*" {...register('logo')} />
                </Field>
                <Field>
                    <FieldLabel htmlFor="description">Mô tả<span className="text-red-600">*</span></FieldLabel>
                    <Textarea {...register('description')} id="description" placeholder="Mô tả cho thương hiệu..." />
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
                        Tạo thương hiệu
                    </Button>
                </div>
            </form>
        </section>
    )
}

export default CreateBrand