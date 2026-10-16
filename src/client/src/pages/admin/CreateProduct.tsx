import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb"
import { Button } from "@/components/ui/button"
import Editor from "@/components/ui/editor"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { useBrandStore } from "@/stores/useBrandStore"
import { useCategoryStore } from "@/stores/useCategoryStore"
import { useSupplierStore } from "@/stores/useSupplierStore"
import type { Variant } from "@/types/other"
import { useEffect } from "react"
import { Controller, useForm  } from "react-hook-form"

interface ProductForm {
    categoryId: string;
    brandId: string;
    supplierId: string;
    name: string;
    description: string;
    image: File | null;
    images: FileList | [];
    variants: Variant[];
}

const CreateProduct = () => {
    const { register, control, handleSubmit } = useForm<ProductForm>({
        defaultValues: {
            categoryId: '',
            brandId: '',
            supplierId: '',
            name: '',
            description: '',
            image: null,
            images: [],
            variants: []
        }
    })

    const { categories, getCategoriesUser } = useCategoryStore()
    const { brands, getBrandByUser } = useBrandStore()
    const { suppliers, getSupplierByUser } = useSupplierStore()

    useEffect(() => {
        getCategoriesUser()
        getBrandByUser()
        getSupplierByUser()
    }, [])

    const onSubmit = (data: ProductForm) => {
        console.log(data)
    }

    const allCategories = []
    for (const c of categories) {
        if (c.children.length > 0) {
            for (const child of c.children) {
                allCategories.push(child)
            }
        } else {
            allCategories.push(c)
        }
    }
    
    return (
        <section className="p-4 space-y-3">
            <Breadcrumb>
                <BreadcrumbList>
                    <BreadcrumbItem>
                        <BreadcrumbLink href="/admin">
                            Quản trị
                        </BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator/>
                    <BreadcrumbItem>
                        <BreadcrumbLink href="/admin/products">
                            Quản lý sản phẩm
                        </BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator/>
                    <BreadcrumbItem>
                        <BreadcrumbPage>Thêm sản phẩm</BreadcrumbPage>
                    </BreadcrumbItem>
                </BreadcrumbList>
            </Breadcrumb>

            <h1 className="font-bold text-lg">1. Thông tin cơ bản</h1>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div className="flex items-center gap-4">
                    <Field>
                        <FieldLabel htmlFor="productName">Tên sản phẩm <span className="text-red-600">*</span></FieldLabel>
                        <Input {...register('name')} id="productName" type="text" placeholder="Tên sản phẩm..."/>
                    </Field>
                    <Field>
                        <FieldLabel htmlFor="categoryId">Chọn danh mục sản phẩm <span className="text-red-600">*</span></FieldLabel>
                        <NativeSelect id="categoryId" {...register('categoryId')}>
                            <NativeSelectOption value=''>- Chọn danh mục sản phẩm -</NativeSelectOption>
                            {
                                allCategories.map(c => {
                                    return (
                                        <NativeSelectOption
                                            value={c._id}
                                            key={c._id}
                                        >
                                            {c.name}
                                        </NativeSelectOption>
                                    )
                                })
                            }
                        </NativeSelect>
                    </Field>
                </div>

                <div className="flex items-center gap-4">
                    <Field>
                        <FieldLabel htmlFor="brandId">Chọn thương hiệu sản phẩm <span className="text-red-600">*</span></FieldLabel>
                        <NativeSelect id="brandId" {...register('brandId')}>
                            <NativeSelectOption value=''>- Chọn thương hiệu -</NativeSelectOption>
                            {
                                brands.map(b => {
                                    return (
                                        <NativeSelectOption 
                                            value={b._id}
                                            key={b._id}
                                        >
                                            {b.name}
                                        </NativeSelectOption>
                                    )
                                })
                            }
                        </NativeSelect>
                    </Field>
                    <Field>
                        <FieldLabel htmlFor="supplierId">Chọn nhà cung cấp sản phẩm <span className="text-red-600">*</span></FieldLabel>
                        <NativeSelect id="supplierId" {...register('supplierId')}>
                            <NativeSelectOption value=''>- Chọn nhà cung cấp -</NativeSelectOption>
                            {
                                suppliers.map(s => {
                                    return (
                                        <NativeSelectOption 
                                            value={s._id}
                                            key={s._id}
                                        >
                                            {s.name}
                                        </NativeSelectOption>
                                    )
                                })
                            }
                        </NativeSelect>
                    </Field>
                </div>
                <Field>
                    <FieldLabel htmlFor="description">Mô tả sản phẩm <span className="text-red-600">*</span></FieldLabel>
                    <Controller
                        name="description"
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

                <h1 className="font-bold text-lg">2. Thông tin chi tiết</h1>
                
                <hr />
                <Button
                    type="submit"
                >
                    Thêm sản phẩm
                </Button>
            </form>
        </section>
    )
}

export default CreateProduct