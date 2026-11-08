import VariantItem from "@/components/admin/VariantItem"
import { Badge } from "@/components/ui/badge"
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import Editor from "@/components/ui/editor"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { Spinner } from "@/components/ui/spinner"
import { useBrandStore } from "@/stores/useBrandStore"
import { useCategoryStore } from "@/stores/useCategoryStore"
import { useProductStore } from "@/stores/useProductStore"
import type { Variant } from "@/types/other"
import { ImagePlus, Plus, Star, X } from "lucide-react"
import { useEffect, useState, type ReactNode } from "react"
import { Controller, useFieldArray, useForm } from "react-hook-form"
import { toast } from "sonner"

interface ProductForm {
    categoryId: string;
    brandId: string;
    name: string;
    description: string;
    images: FileList | null;
    variants: Variant[];
}

const MAX_IMAGES = 10

const emptyVariant: Variant = {
    sku: '',
    attributes: [{ color: '', stock: 0 }],
    storage: '',
    ram: '',
    price: 0,
    salePrice: 0,
    status: 'outOfStock',
    main: false,
    specifications: [],
}

// Khối card dùng chung cho từng phần của form
const Section = ({
    title,
    description,
    action,
    children,
}: {
    title: string
    description?: string
    action?: ReactNode
    children: ReactNode
}) => (
    <div className="rounded-xl border bg-card shadow-sm">
        <div className="flex items-start justify-between gap-3 border-b px-5 py-4">
            <div>
                <h2 className="font-semibold leading-none">{title}</h2>
                {description && (
                    <p className="mt-1.5 text-sm text-muted-foreground">{description}</p>
                )}
            </div>
            {action}
        </div>
        <div className="space-y-4 p-5">{children}</div>
    </div>
)

const Required = () => <span className="text-red-600">*</span>

const CreateProduct = () => {
    const { createProduct, productLoading } = useProductStore()
    const { register, control, watch, setValue, reset, handleSubmit } = useForm<ProductForm>({
        defaultValues: {
            categoryId: '',
            brandId: '',
            name: '',
            description: '',
            images: null,
            variants: [{ ...emptyVariant, main: true }],
        },
    })

    const { fields, append, remove } = useFieldArray({
        control,
        name: 'variants',
    })

    const images = watch('images')
    const [previews, setPreviews] = useState<string[]>([])
    useEffect(() => {
        const urls = Array.from(images ?? []).map((f) => URL.createObjectURL(f))
        setPreviews(urls)
        return () => urls.forEach((u) => URL.revokeObjectURL(u))
    }, [images])

    // Chỉ cho 1 variant là main
    const handleSetMain = (index: number) => {
        fields.forEach((_, i) => {
            setValue(`variants.${i}.main`, i === index)
        })
    }

    const handleRemove = (index: number) => {
        const wasMain = watch(`variants.${index}.main`)
        remove(index)
        // Nếu xóa variant main thì gán main cho cái đầu tiên
        if (wasMain) setValue('variants.0.main', true)
    }

    const { categories, getCategoriesUser } = useCategoryStore()
    const { brands, getBrandByUser } = useBrandStore()

    useEffect(() => {
        getCategoriesUser()
        getBrandByUser()
    }, [])

    const onSubmit = async (data: ProductForm) => {
        const { categoryId, brandId, name, description, images, variants } = data

        if (!categoryId || !brandId || !name || !description || !images || !variants) {
            toast.error('Vui lòng điền đầy đủ thông tin')
            return
        }

        await createProduct(categoryId, brandId, name, description, images, variants)
        reset()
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

    const overLimit = previews.length > MAX_IMAGES

    return (
        <section className="relative space-y-4 p-4">
            {productLoading && (
                <div className="fixed inset-0 z-50 flex items-center justify-center gap-2 bg-background/70 backdrop-blur-sm">
                    <Spinner /> Đang xử lý...
                </div>
            )}

            <Breadcrumb>
                <BreadcrumbList>
                    <BreadcrumbItem>
                        <BreadcrumbLink href="/admin">Quản trị</BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                        <BreadcrumbLink href="/admin/products">Quản lý sản phẩm</BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                        <BreadcrumbPage>Thêm sản phẩm</BreadcrumbPage>
                    </BreadcrumbItem>
                </BreadcrumbList>
            </Breadcrumb>

            <div>
                <h1 className="text-xl font-bold">Thêm sản phẩm mới</h1>
                <p className="text-sm text-muted-foreground">
                    Nhập thông tin cơ bản, hình ảnh và các phiên bản của sản phẩm.
                </p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                <div className="grid gap-6 lg:grid-cols-3">
                    {/* ===== Cột trái ===== */}
                    <div className="space-y-6 lg:col-span-2">
                        <Section
                            title="1. Thông tin cơ bản"
                            description="Tên và mô tả hiển thị ở trang chi tiết sản phẩm."
                        >
                            <Field>
                                <FieldLabel htmlFor="productName">
                                    Tên sản phẩm <Required />
                                </FieldLabel>
                                <Input
                                    {...register('name')}
                                    id="productName"
                                    type="text"
                                    placeholder="VD: iPhone 16 Pro Max"
                                />
                            </Field>

                            <Field>
                                <FieldLabel htmlFor="description">
                                    Mô tả sản phẩm <Required />
                                </FieldLabel>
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
                        </Section>
                    </div>

                    {/* ===== Cột phải ===== */}
                    <div className="space-y-6">
                        <Section title="Phân loại">
                            <Field>
                                <FieldLabel htmlFor="categoryId">
                                    Danh mục <Required />
                                </FieldLabel>
                                <NativeSelect id="categoryId" {...register('categoryId')}>
                                    <NativeSelectOption value="">- Chọn danh mục sản phẩm -</NativeSelectOption>
                                    {allCategories.map((c) => (
                                        <NativeSelectOption value={c._id} key={c._id}>
                                            {c.name}
                                        </NativeSelectOption>
                                    ))}
                                </NativeSelect>
                            </Field>

                            <Field>
                                <FieldLabel htmlFor="brandId">
                                    Thương hiệu <Required />
                                </FieldLabel>
                                <NativeSelect id="brandId" {...register('brandId')}>
                                    <NativeSelectOption value="">- Chọn thương hiệu -</NativeSelectOption>
                                    {brands.map((b) => (
                                        <NativeSelectOption value={b._id} key={b._id}>
                                            {b.name}
                                        </NativeSelectOption>
                                    ))}
                                </NativeSelect>
                            </Field>
                        </Section>
                    </div>
                </div>

                <Section
                    title="Hình ảnh sản phẩm"
                    description={`Tối đa ${MAX_IMAGES} ảnh, ảnh đầu tiên là ảnh đại diện.`}
                    action={
                        previews.length > 0 && (
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="text-red-600 hover:text-red-700"
                            onClick={() => setValue('images', null)}
                        >
                            <X className="mr-1 h-4 w-4" /> Xóa tất cả
                        </Button>
                    )}
                >
                    <Field>
                        <FieldLabel
                            htmlFor="images"
                            className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed px-4 py-8 text-center transition hover:border-blue-900 hover:bg-muted/50"
                        >
                            <ImagePlus className="h-8 w-8 text-muted-foreground" />
                            <span className="text-sm font-medium">Bấm để chọn ảnh</span>
                            <span className="text-xs text-muted-foreground">
                                PNG, JPG, WEBP — chọn nhiều ảnh cùng lúc
                            </span>
                        </FieldLabel>
                        <Input
                            id="images"
                            type="file"
                            multiple
                            accept="image/*"
                            className="hidden"
                            {...register('images')}
                        />
                    </Field>

                        {previews.length > 0 && (
                        <>
                            <p className={`text-sm text-muted-foreground`}>
                                Đã chọn {previews.length}/{MAX_IMAGES} ảnh
                            </p>
                            <div className="grid grid-cols-5 gap-3 sm:grid-cols-5">
                                {previews.map((src, i) => (
                                    <Card
                                        key={src}
                                        className="relative"
                                    >
                                        <CardContent>
                                            <img
                                                src={src}
                                                alt={`preview ${i + 1}`}
                                                className="h-full w-full object-cover"
                                            />
                                            {i === 0 && (
                                                <Badge className="absolute left-1 top-1 inline-flex items-center gap-1 bg-blue-900 px-1.5 py-0.5 text-[10px] font-medium text-white">
                                                    Ảnh chính
                                                </Badge>
                                            )}
                                        </CardContent>
                                    </Card>
                                ))}
                            </div>
                        </>
                    )}
                </Section>

                {/* ===== Phiên bản ===== */}
                <Section
                    title={`2. Các phiên bản (${fields.length})`}
                    description="Mỗi phiên bản gồm SKU, cấu hình, giá, tồn kho theo màu và thông số kỹ thuật."
                    action={
                        <Button
                            type="button"
                            variant="ghost"
                            onClick={() => append({ ...emptyVariant })}
                            className="bg-blue-900 text-white hover:bg-blue-800 hover:text-white"
                        >
                            <Plus className="mr-1 h-4 w-4" /> Thêm phiên bản
                        </Button>
                    }
                >
                    <div className="space-y-4">
                        {fields.map((field, index) => (
                            <VariantItem
                                key={field.id}
                                index={index}
                                control={control}
                                register={register}
                                isMain={!!watch(`variants.${index}.main`)}
                                onSetMain={() => handleSetMain(index)}
                                onRemove={() => handleRemove(index)}
                                canRemove={fields.length > 1}
                            />
                        ))}
                    </div>
                </Section>

                {/* ===== Thanh thao tác cố định ===== */}
                <div className="sticky bottom-0 z-10 -mx-4 border-t bg-background/80 px-4 py-3 backdrop-blur">
                    <div className="mx-auto flex max-w-6xl items-center justify-end gap-2">
                        <Button type="button" variant="outline" onClick={() => reset()}>
                            Hủy
                        </Button>
                        <Button
                            type="submit"
                            variant="ghost"
                            disabled={productLoading || overLimit}
                            className="bg-blue-900 text-white hover:bg-blue-800 hover:text-white"
                        >
                            Lưu sản phẩm
                        </Button>
                    </div>
                </div>
            </form>
        </section>
    )
}

export default CreateProduct