import FormatDesc from "@/components/client/FormatDesc"
import ProductDescription from "@/components/client/FormatDesc"
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Spinner } from "@/components/ui/spinner"
import { useProductStore } from "@/stores/useProductStore"
import type { Product, Variant } from "@/types/other"
import { ChevronLeft, ChevronRight, RefreshCcw, ShieldCheck, Star, Truck } from "lucide-react"
import { useEffect, useMemo, useState } from "react"
import { Link, Navigate, useParams } from "react-router-dom"

const getFinalPrice = (v?: Variant) => {
    if (!v) return { final: 0, original: null as number | null, discount: 0 }
    const price = Number(v.price)
    const sale = Number(v.salePrice)
    const hasSale = sale > 0 && sale < price
    return {
        final: hasSale ? sale : price,
        original: hasSale ? price : null,
        discount: hasSale ? Math.round((1 - sale / price) * 100) : 0,
    }
}


const ProductDetail = () => {
    const { slug } = useParams<{ slug: string }>()
    const { getProductBySlug, productLoading } = useProductStore()

    const [product, setProduct] = useState<Product | null>(null)
 
    const [activeImg, setActiveImg] = useState(0)
    const [variantIdx, setVariantIdx] = useState(0)
    const [qty, setQty] = useState(1)
 
    useEffect(() => {
        if (!slug) return
        const fetchProduct = async () => {
            const data = await getProductBySlug(slug)
            
            setProduct(data)
        }

        fetchProduct()
        console.log(product);
        
    }, [slug])
 
    const images = useMemo(() => {
        if (!product) return []
        return product.images?.length ? product.images : [product.image]
    }, [product])

    const rating = Number(product?.ratingAvg) || 0
    const variant = product?.variants[variantIdx]
 
    const addToCart = () => {
        // TODO: gọi store giỏ hàng của bạn ở đây
    }

    if (productLoading) {
        return (
            <div className="flex items-center justify-center gap-3">
                <Spinner /> <p>Đang tải dữ liệu...</p>
            </div>
        )
    }

    // if (!product) {
    //     return <Navigate to={'/404'} />
    // }
 
    return (
        <div className="mx-auto max-w-[1250px] space-y-4 p-4">
            {/* Breadcrumb */}
            <Breadcrumb className="flex flex-wrap items-center gap-1 text-sm text-muted-foreground">
                <BreadcrumbList>
                    <BreadcrumbItem>
                        <BreadcrumbLink href="/">
                            Trang chủ
                        </BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator/>
                    <BreadcrumbItem>
                        <BreadcrumbLink href={product?.categoryId?.slug}>
                            {product?.categoryId?.name}
                        </BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator/>
                    <BreadcrumbPage>
                        {product?.name}
                    </BreadcrumbPage>
                </BreadcrumbList>
            </Breadcrumb>
 
            <div className="flex flex-wrap items-center gap-3 pb-3">
                <h1 className="text-xl font-bold md:text-2xl">{product?.name}</h1>
                <div className="flex items-center gap-1 text-sm">
                    <Star className={`h-4 w-4 ${rating > 0 ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} />
                    <span className="font-medium">{rating > 0 ? rating.toFixed(1) : 'Chưa có đánh giá'}</span>
                    {!!product?.ratingCount && <span className="text-muted-foreground">({product?.ratingCount} đánh giá)</span>}
                </div>
            </div>
 
            <div className="grid gap-6 lg:grid-cols-2">
                {/* ===== Cột trái: ảnh + thông số + mô tả ===== */}
                <div className="space-y-6">
                    <Card className="group relative bg-white p-4">
                        {images.length > 1 && (
                            <>
                                <Button
                                    title="Hình ảnh trước"
                                    size="icon"
                                    variant="outline"
                                    onClick={() => setActiveImg(activeImg - 1)}
                                    disabled={activeImg === 0}
                                    className="absolute hidden group-hover:flex left-2 top-1/2 z-10 h-9 w-9 -translate-y-1/2 rounded-full bg-white shadow-md hover:bg-gray-100"
                                >
                                    <ChevronLeft />
                                </Button>
                                <Button
                                    title="Hình ảnh tiếp theo"
                                    size="icon"
                                    variant="outline"
                                    onClick={() => setActiveImg(activeImg + 1)}
                                    disabled={activeImg === product?.images.length - 1}
                                    className="absolute hidden group-hover:flex right-2 top-1/2 z-10 h-9 w-9 -translate-y-1/2 rounded-full bg-white shadow-md hover:bg-gray-100"
                                >
                                    <ChevronRight />
                                </Button>
                            </>
                        )}
                        <div className="flex aspect-[4/3] items-center justify-center">
                            <img
                                src={product?.images[activeImg]?.url}
                                alt={product?.name}
                                className="max-h-full max-w-full object-contain"
                            />
                        </div>
                    </Card>
                    {images.length > 1 && (
                        <div className="mt-4 flex gap-2">
                            {images.map((img, i) => (
                                <Button
                                    variant={'ghost'}
                                    key={i}
                                    onClick={() => setActiveImg(i)}
                                    className={`h-16 w-16 shrink-0 rounded-lg border-2 border-bg-gray-400 p-1 transition-colors ${
                                        i === activeImg ? 'border-blue-600' : 'hover:border-gray-400'
                                    }`}
                                >
                                    <img src={img.url} alt="" className="h-full w-full object-contain" />
                                </Button>
                            ))}
                        </div>
                    )}

                </div>

                {/* Cột phải */}
                <div className="space-y-6">
                    {/* phiên bản */}
                    <div className="flex flex-col gap-2">
                        <h3 className="font-bold">Phiên bản</h3>
                        <ul className="flex items-center gap-3">
                            {
                                product?.variants.map(variant => {
                                    const isActive = variant.main
                                    return (
                                        <li>
                                            <Button
                                                variant={'outline'}
                                                size={'lg'}
                                                className={isActive && 'border-blue-600'}
                                            >
                                                {variant.ram} {variant.storage}
                                            </Button>
                                        </li>
                                    )
                                })
                            }
                        </ul>
                    </div>
                    {/* Màu sắc */}
                    <div className="flex flex-col gap-2">
                        <h3 className="font-bold">Màu sắc</h3>
                        <ul className="flex items-center gap-3">
                            {
                                variant?.attributes.map((attribute, index) => {
                                    const isActive = index === 0
                                    return (
                                        <li>
                                            <Button
                                                variant={'outline'}
                                                size={'lg'}
                                                className={isActive && 'border-blue-600'}
                                            >
                                                {attribute.color}
                                            </Button>
                                        </li>
                                    )
                                })
                            }
                        </ul>
                    </div>
                </div>
            </div>

            <h2 className="pt-4 text-xl font-bold">Đặc điểm nổi bậc của {product?.name}</h2>
            <FormatDesc html={product?.description} />
        </div>
    )
}

export default ProductDetail