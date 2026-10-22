import { useEffect, useRef, useState } from "react"
import { useParams } from "react-router-dom"
import { Edit, Plus, Trash2 } from "lucide-react"

import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbPage,
    BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Button } from "@/components/ui/button"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { useProductStore } from "@/stores/useProductStore"
import type { Product } from "@/types/other"
import type { Variant } from "@/types/other"
import { Spinner } from "@/components/ui/spinner"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import CreateVariant from "@/components/admin/CreateVariant"
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import EditVariant from "@/components/admin/EditVariant"
import { Card, CardContent, CardFooter } from "@/components/ui/card"
import { useForm } from "react-hook-form"


const EditProduct = () => {
    const { id } = useParams()
    const { getProductById, productLoading, deleteVariant, updateMainVariant, updateMainImage, addImage, deleteImage } = useProductStore()
    const product = useProductStore((s) => s.products.find((p) => p._id === id))
    const { register, handleSubmit } = useForm<Product>({
        defaultValues: {
            _id: product?._id,
            brandId: product?.brandId,
            supplierId: product?.supplierId,
            categoryId: product?.categoryId,
            name: product?.name,
            description: product?.description,
            image: product?.image,
            images: product?.images
        }
    })

    const [openCreateVariant, setOpenCreateVariant] = useState(false)
    const length = product?.variants.length

    const [editVariant, setEditVariant] = useState<Variant | null>(null)
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleSelectFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files
        if (!files || files.length === 0) return

        // files là FileList, chuyển sang mảng nếu cần xử lý
        const selectedFiles = Array.from(files)

        addImage(product?._id, selectedFiles)

        // reset để lần sau chọn lại cùng một file vẫn kích hoạt onChange
        e.target.value = "";
    };

    useEffect(() => {
        if (id) {
            getProductById(id)
        }
    }, [id])


    if (productLoading) {
        return (
            <div className="min-h-[90%] z-20 flex items-center justify-center">
                <Spinner />  <span> Đang xử lý...</span>
            </div>
        )
    }

    return (
        <section className="space-y-3 p-4">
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
                        <BreadcrumbPage>Chỉnh sửa</BreadcrumbPage>
                    </BreadcrumbItem>
                </BreadcrumbList>
            </Breadcrumb>

            {product ? (
                <div className="space-y-4">
                    <div className="space-y-3">
                        <h1 className="text-lg font-bold">1. Thông tin sản phẩm</h1>

                        <Field>
                            <FieldLabel htmlFor="name">Tên sản phẩm</FieldLabel>
                            <Input
                                id="name"
                                type="text"
                                placeholder="Nhập tên sản phẩm"
                                value={product.name}
                            />
                        </Field>
                        <Field>
                            <div className="flex items-center justify-between">
                                <FieldLabel>Quản lý hình ảnh</FieldLabel>

                                <Input
                                    ref={fileInputRef}
                                    type="file"
                                    accept="image/*"
                                    multiple
                                    hidden
                                    onChange={handleSelectFiles}
                                />

                                <Button
                                    size='sm'
                                    variant='ghost'
                                    className='text-white bg-blue-900'
                                    onClick={() => fileInputRef.current?.click()}
                                >
                                    <Plus className="h-4 w-4"/> Thêm hình ảnh
                                </Button>
                            </div>
                            <div className="flex flex-wrap gap-4">
                                {product.images.map((image) => (
                                    <Card key={image.publicId} className="group relative w-35 shrink-0 overflow-hidden gap-0">
                                        <Button
                                            title="Xóa hình ảnh"
                                            type="button"
                                            size="icon"
                                            variant="destructive"
                                            className="absolute right-2 top-2 z-20 h-7 w-7 rounded-full bg-red-600 text-white opacity-0 shadow-lg transition-all duration-200 hover:scale-110 hover:bg-red-700 group-hover:opacity-100"
                                            onClick={() => deleteImage(product._id, image.publicId)}
                                            disabled= { product.images.length <= 1 }
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                        <CardContent className="flex flex-col gap-2">
                                            <img
                                                src={image.url}
                                                alt="Hình ảnh sản phẩm"
                                                className="aspect-square w-full rounded-md object-cover"
                                            />

                                            {image.publicId === product.image.publicId && (
                                                <p className="py-1 text-center text-xs font-bold">
                                                    Hình ảnh chính
                                                </p>
                                            )}
                                            {image.publicId !== product.image.publicId && (
                                                <Button
                                                    title='Đặt làm ảnh chính'
                                                    className="h-auto whitespace-normal bg-blue-900 text-xs text-white hover:bg-blue-800 line-clamp-1"
                                                    onClick={() => updateMainImage(product._id, image)}
                                                >
                                                    Đặt làm ảnh chính
                                                </Button>
                                            )}
                                        </CardContent>
                                    </Card>
                                ))}
                            </div>
                        </Field>
                    </div>

                    {/* 2. Thông tin phiên bản */}
                    <div className="space-y-3">
                        <div className="flex items-center justify-between">
                            <h1 className="text-lg font-bold">2. Thông tin phiên bản</h1>
                            <Button variant='ghost' className='bg-blue-900 text-white' type="button" onClick={() => setOpenCreateVariant(true)}>
                                <Plus className="h-4 w-4" />
                                Thêm phiên bản
                            </Button>
                        </div>

                        <div className="space-y-3">
                                {product.variants.map((field, index) => {
                                    const isMain = field?.main
                                    return (
                                        <div className="rounded-xl border bg-muted/40 p-4">
                                            <div className="mb-3 flex items-center justify-between">
                                                <span className="text-sm font-semibold space-x-2">
                                                    Phiên bản {index + 1}
                                                    {
                                                        isMain && <Badge variant='ghost' className="ml-2 rounded bg-blue-100 px-1.5 py-0.5 text-xs text-blue-700">Sản phẩm chính</Badge>
                                                    }
                                                </span>
                                                <div className="flex items-center gap-2">
                                                    {
                                                        field.quantity > 5 ? <Badge variant='ghost' className="text-green-900 bg-green-100">Còn hàng</Badge>
                                                        : field.quantity <= 5 && field.quantity >= 1 ? <Badge variant='ghost' className="text-amber-700 bg-amber-100">Sắp hết hàng</Badge>
                                                        : <Badge variant='destructive'>Hết hàng</Badge>
                                                    }
                                                    {
                                                        !isMain && 
                                                        <Button
                                                            type="button"
                                                            variant='ghost'
                                                            className='bg-blue-900 text-white'
                                                            onClick={() => updateMainVariant(id, field)}
                                                        >
                                                            Đặt làm sản phẩm chính
                                                        </Button>
                                                    }
                                                    <Button
                                                        title="Chỉnh sửa"
                                                        type="button"
                                                        variant="ghost"
                                                        size="icon"
                                                        className='text-amber-500 hover:bg-amber-100 hover:text-amber-600'
                                                        onClick={() => setEditVariant(field)}
                                                    >
                                                        <Edit />
                                                    </Button>
                                                    <Button
                                                        title="Xóa"
                                                        type="button"
                                                        variant="ghost"
                                                        size="icon"
                                                        className="text-red-500 hover:bg-red-50 hover:text-red-600"
                                                        disabled={length <= 1}
                                                        >
                                                            <Dialog>
                                                                <DialogTrigger><Trash2  className="w-4 h-4"/></DialogTrigger>
                                                                <DialogContent>
                                                                    <DialogHeader>
                                                                        <DialogTitle className={`text-center`}>Bạn có muốn xóa phiên bản {field.sku}</DialogTitle>
                                                                        <DialogDescription className={`text-center`}>
                                                                            Nếu xóa phiên bản sẽ không thể khôi phục.
                                                                        </DialogDescription>
                                                                    </DialogHeader>
                                                                    <DialogFooter>
                                                                        <DialogClose render={<Button variant="outline">Hủy bỏ</Button>} />
                                                                        <Button 
                                                                            variant={`ghost`} 
                                                                            className={`text-white bg-blue-900`} 
                                                                            type="submit"
                                                                            onClick={() => deleteVariant(id, field._id)}
                                                                        >
                                                                            Xóa
                                                                        </Button>
                                                                    </DialogFooter>
                                                                </DialogContent>
                                                            </Dialog>
                                                    </Button>
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-4">
                                                <Field>
                                                    <FieldLabel>SKU</FieldLabel>
                                                    <Input
                                                        placeholder="VD: IP15-128-BLK"
                                                        value={field.sku}
                                                        disabled
                                                    />
                                                </Field>

                                                <Field>
                                                    <FieldLabel>Màu sắc</FieldLabel>
                                                    <Input
                                                        placeholder="VD: Đen"
                                                        value={field.color}
                                                        disabled
                                                    />
                                                </Field>

                                                <Field>
                                                    <FieldLabel>RAM</FieldLabel>
                                                    <Input
                                                        placeholder="VD: 8GB"
                                                        value={field.ram}
                                                        disabled
                                                    />
                                                </Field>

                                                <Field>
                                                    <FieldLabel>Bộ nhớ</FieldLabel>
                                                    <Input
                                                        placeholder="VD: 256GB"
                                                        value={field.storage}
                                                        disabled
                                                    />
                                                </Field>

                                                <Field>
                                                    <FieldLabel>Giá</FieldLabel>
                                                    <Input
                                                        type="number"
                                                        placeholder="Giá"
                                                        value={field.price}
                                                        disabled
                                                    />
                                                </Field>

                                                <Field>
                                                    <FieldLabel>Giá khuyến mãi</FieldLabel>
                                                    <Input
                                                        type="number"
                                                        placeholder="Giá khuyến mãi"
                                                        value={field.salePrice}
                                                        disabled
                                                    />
                                                </Field>

                                                <Field>
                                                    <FieldLabel>Tồn kho</FieldLabel>
                                                    <Input
                                                        type="number"
                                                        placeholder="Số lượng tồn kho"
                                                        value={field.quantity}
                                                        disabled
                                                    />
                                                </Field>
                                                    
                                                <Field>
                                                    <FieldLabel className="text-sm">Đang bán</FieldLabel>
                                                    <Switch checked={field.isActive}/>
                                                </Field>
                                            </div>
                                        </div>
                                    )
                                })}
                            {product.variants.length === 0 && (
                                <p className="text-sm text-muted-foreground">
                                    Chưa có phiên bản nào. Nhấn "Thêm phiên bản" để tạo mới.
                                </p>
                            )}
                        </div>
                    </div>
                </div>
            ) : (
                <div className="flex min-h-[80vh] items-center justify-center">
                    <p>Không tìm thấy sản phẩm</p>
                </div>
            )}

            { openCreateVariant && <CreateVariant isOpen={openCreateVariant} onClose={() => setOpenCreateVariant(false)}/> }
            { editVariant && <EditVariant isOpen={editVariant} onClose={() => setEditVariant(null)}/> }
        </section>
    )
}

export default EditProduct