import VariantItem from "@/components/admin/VariantItem"
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb"
import { Button } from "@/components/ui/button"
import Editor from "@/components/ui/editor"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { Spinner } from "@/components/ui/spinner"
import { useBrandStore } from "@/stores/useBrandStore"
import { useCategoryStore } from "@/stores/useCategoryStore"
import { useProductStore } from "@/stores/useProductStore"
import { useSupplierStore } from "@/stores/useSupplierStore"
import type { Variant } from "@/types/other"
import { ImagePlus, Plus } from "lucide-react"
import { useEffect, useState } from "react"
import { Controller, useFieldArray, useForm  } from "react-hook-form"

interface ProductForm {
    categoryId: string;
    brandId: string;
    supplierId: string;
    name: string;
    description: string;
    images: FileList | null;
    variants: Variant[];
}

const emptyVariant: Variant = {
  sku: '',
  color: '',
  storage: '',
  ram: '',
  price: 0,
  salePrice: 0,
  quantity: 0,
  isActive: true,
  main: false,
  specifications: [],
};

const CreateProduct = () => {
    const { createProduct, productLoading } = useProductStore()
    const { register, control, watch, setValue, reset, handleSubmit } = useForm<ProductForm>({
        defaultValues: {
            categoryId: '',
            brandId: '',
            supplierId: '',
            name: '',
            description: '',
            images: null,
            variants: [{...emptyVariant, main: true}]
        }
    })

    const { fields, append, remove } = useFieldArray({
        control,
        name: 'variants',
    });

    const images = watch('images');
    const [previews, setPreviews] = useState<string[]>([]);
    useEffect(() => {
        const urls = Array.from(images ?? []).map((f) => URL.createObjectURL(f));
        setPreviews(urls);
        return () => urls.forEach((u) => URL.revokeObjectURL(u));
    }, [images]);


    // Chỉ cho 1 variant là main
    const handleSetMain = (index: number) => {
        fields.forEach((_, i) => {
            setValue(`variants.${i}.main`, i === index);
        });
    };

    const handleRemove = (index: number) => {
        const wasMain = watch(`variants.${index}.main`);
        remove(index);
        // Nếu xóa variant main thì gán main cho cái đầu tiên
        if (wasMain) setValue('variants.0.main', true);
    };

    const { categories, getCategoriesUser } = useCategoryStore()
    const { brands, getBrandByUser } = useBrandStore()
    const { suppliers, getSupplierByUser } = useSupplierStore()

    useEffect(() => {
        getCategoriesUser()
        getBrandByUser()
        getSupplierByUser()
    }, [])

    const onSubmit = async (data: ProductForm) => {
        const { categoryId, brandId, supplierId, name, description, images, variants } = data

        await createProduct(categoryId, brandId, supplierId, name, description, images, variants)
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

    if (productLoading) {
        return (
            <div className="min-h-[90%] z-20 flex items-center justify-center">
                <Spinner /> Đang xử lý...
            </div>
        )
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

                <Field>
                    <FieldLabel htmlFor="images">
                        Thêm hình ảnh (Tối đa 10 ảnh, ảnh đầu là ảnh đại diện) 
                    </FieldLabel>
                    <Input
                        id="images" 
                        type="file"
                        multiple
                        {...register('images')}
                    />
                    {previews.length > 0 && (
                        <div className="grid grid-cols-10 gap-2">
                        {previews.map((src, i) => (
                            <div key={src} className="relative aspect-square overflow-hidden rounded-md border">
                                <img src={src} alt={`preview ${i + 1}`} className="h-full w-full object-cover" />
                            </div>
                        ))}
                        </div>
                    )}
                </Field>

                <h1 className="font-bold text-lg">2. Thông tin chi tiết</h1>
                
                <div className="space-y-4">
                    <div className="flex items-center justify-between">
                        <h2 className="text-lg font-semibold">Các phiên bản ({fields.length})</h2>
                        <Button 
                            type="button" 
                            variant='ghost'
                            onClick={() => append({ ...emptyVariant })}
                            className={'bg-blue-900 text-white'}
                        >
                            <Plus className="mr-1 h-4 w-4" /> Thêm phiên bản
                        </Button>
                    </div>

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

                <div className="mx-auto flex max-w-6xl items-center justify-end gap-2 p-3 md:px-6">
                    <Button type="button" variant="outline" onClick={() => reset()}>Hủy</Button>
                    <Button 
                        type="submit"
                        variant={'ghost'}
                        className='bg-blue-900 text-white'
                    >
                        Lưu sản phẩm
                    </Button>
                </div>
            </form>
        </section>
    )
}

export default CreateProduct