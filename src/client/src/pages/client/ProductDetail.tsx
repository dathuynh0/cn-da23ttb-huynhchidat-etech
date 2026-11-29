import FormatDesc from "@/components/client/FormatDesc"
import { ProductCard } from "@/components/client/ProductList"
import ProductReviews from "@/components/client/ProductReviews"
import ProductSpecifications from "@/components/client/ProductSpecifications"
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"
import { useAuthStore } from "@/stores/useAuthStore"
import { useCartStore } from "@/stores/useCartStore"
import { useProductStore } from "@/stores/useProductStore"
import { useReviewStore } from "@/stores/useReviewStore"
import type { Product, Variant } from "@/types/other"
import { cn } from "cn"
import { ChevronLeft, ChevronRight, Heart, Minus, Plus, RefreshCcw, ShieldCheck, ShoppingBasket, Star, Truck } from "lucide-react"
import { useEffect, useMemo, useState } from "react"
import { Link, Navigate, useParams } from "react-router-dom"
import { toast } from "sonner"


const ProductDetail = () => {
    const { slug } = useParams<{ slug: string }>()

    const { getProductBySlug, productLoading } = useProductStore()
    const reviews = useReviewStore(s => s.reviews)
    const getReviewOfProduct = useReviewStore(s => s.getReviewOfProduct)

    const addToCart = useCartStore(s => s.addToCart)
    const accessToken = useAuthStore(s => s.accessToken)

    const [product, setProduct] = useState<Product | null>(null)
    const [related, setRelated] = useState<Product[]>([])
 
    const [activeImg, setActiveImg] = useState(0)
    const [variantIdx, setVariantIdx] = useState(0)
    const [colorIdx, setColorIdx] = useState(0)
    const [qty, setQty] = useState(1)
 
    useEffect(() => {
        if (!slug) return
        const fetchProduct = async () => {
            const data = await getProductBySlug(slug)
            
            setProduct(data.product)
            setRelated(data.related)
        }

        fetchProduct()
    }, [slug])

    useEffect(() => {
        if (!product) return

        getReviewOfProduct(product._id)
        document.title = `${product?.name}`
    }, [product])
 
    const images = useMemo(() => {
        if (!product) return []
        return product.images?.length ? product.images : [product.image]
    }, [product])

    const rating = Number(product?.ratingAvg) || 0
    const variant = product?.variants[variantIdx]
    const attribute = variant?.attributes[colorIdx]
 
    const handleSelectVariant = (index: number) => {
        setVariantIdx(index)
        setColorIdx(0) // đổi phiên bản thì reset màu
        setQty(1)
    }

    const handleSelectColor = (index: number) => {
        setColorIdx(index)
        setQty(1)
    }

    const maxQty = attribute?.stock ?? 1;

    const hasDiscount = variant?.salePrice > 0 && variant?.salePrice < variant?.price;
    const discountPercent = hasDiscount
        ? Math.round(((variant?.price - variant?.salePrice) / variant?.price) * 100)
        : 0;
    

    const handleAddToCart = async () => {
        if (!product || !variant || !attribute) return;

        if (accessToken) {
            await addToCart(product._id, variant.sku, attribute.color, qty)
        } else {
            const cart = JSON.parse(localStorage.getItem('cart')) || []

            if (cart && cart.length !== 0) {
                const existing = cart.find(c => c.productId._id === product._id && c.sku === variant.sku && c.color === attribute.color)

                if (existing) {
                    toast.error('Sản phẩm đã có trong giỏ')
                    return
                }
            }
            cart.push(
                {
                    productId: {
                        _id: product._id,
                        image: product.image,
                        name: product.name,
                        slug: product.slug,
                        variants: product.variants
                    },
                    sku: variant.sku,
                    color: attribute.color,
                    quantity: qty,
                    price: variant.salePrice > 0 ? variant.salePrice : variant.price,
                })

            localStorage.setItem('cart', JSON.stringify(cart))
            toast.success('Thêm vào giỏ hàng thành công')
            window.location.reload()
        }
    }

    if (productLoading) {
        return (
            <div className="flex items-center justify-center gap-3">
                <Spinner /> <p>Đang tải dữ liệu...</p>
            </div>
        )
    }
 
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
                        <BreadcrumbLink href={`/collections/${product?.categoryId?.slug}`}>
                            {product?.categoryId?.name}
                        </BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator/>
                    <BreadcrumbPage>
                        {product?.name}
                    </BreadcrumbPage>
                </BreadcrumbList>
            </Breadcrumb>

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
                        <div className="relative flex aspect-[4/3] items-center justify-center">
                            {hasDiscount && (
                                <span className="absolute flex items-center justify-center top-2 right-2 z-10 h-10 w-10 rounded-full bg-red-600 px-2 py-0.5 text-xs font-bold text-white shadow">
                                    -{discountPercent}%
                                </span>
                            )}
                            <img
                                src={product?.images[activeImg]?.url}
                                alt={product?.name}
                                className="max-h-full max-w-full object-contain"
                            />
                        </div>
                    </Card>
                    {images.length > 1 && (
                        <div className="mt-4 flex gap-2 overflow-x-auto">
                            {images.map((img, i) => (
                                <Button
                                    variant={'ghost'}
                                    key={i}
                                    onClick={() => setActiveImg(i)}
                                    className={`h-16 w-16 shrink-0 rounded-lg border-2 p-1 transition-colors ${
                                        i === activeImg ? 'border-blue-600' : 'hover:border-gray-400'
                                    }`}
                                >
                                    <img src={img.url} alt="" className="h-full w-full object-contain" />
                                </Button>
                            ))}
                        </div>
                    )}

                    <ProductSpecifications specifications={product?.variants[variantIdx]?.specifications} />
                </div>

                {/* Cột phải */}
                <div className="space-y-6">
                    <div className="flex flex-wrap items-center gap-3">
                        <h1 className="text-xl font-bold md:text-2xl">{product?.name} {product?.variants[variantIdx].ram} {product?.variants[variantIdx].storage}</h1>
                        <div className="flex items-center gap-1 text-sm">
                            <Star className={`h-4 w-4 ${rating > 0 ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} />
                            <span className="font-medium">{rating > 0 ? rating.toFixed(1) : 'Chưa có đánh giá'}</span>
                            {!!product?.ratingCount && <span className="text-muted-foreground">({product?.ratingCount} đánh giá)</span>}
                        </div>
                    </div>
                    {/* price */}
                    <div className="flex items-center gap-3 text-xl">
                        <p className="font-bold text-red-600">
                            {
                                product?.variants[variantIdx].salePrice !== 0
                                ? `${Number(product?.variants[variantIdx].salePrice).toLocaleString('vi-VN')}đ`
                                : `${Number(product?.variants[variantIdx].price).toLocaleString('vi-VN')}đ`
                            }
                        </p>
                        {
                            product?.variants[variantIdx].salePrice !== 0 && <p className="text-muted-foreground line-through">{Number(product?.variants[variantIdx].price).toLocaleString('vi-VN')}đ</p>
                        }
                    </div>
                    {/* phiên bản */}
                    {
                        product?.variants.length >= 1 && 
                        <div className="flex flex-col gap-2">
                            <h3 className="font-bold">Phiên bản</h3>
                            <ul className="flex items-center gap-3">
                                {
                                    product?.variants.map((variant, index) => {
                                        return (
                                            <li key={variant._id}>
                                                <Button
                                                    variant={'outline'}
                                                    size={'lg'}
                                                    onClick={() => handleSelectVariant(index)}
                                                    className={cn(index === variantIdx && "border-blue-600")}
                                                >
                                                    {
                                                        variant.ram ? `${variant.ram} ${variant.storage}` : (`${variant.sku}`)
                                                    }
                                                </Button>
                                            </li>
                                        )
                                    })
                                }
                            </ul>
                        </div>
                    }
                    {/* Màu sắc */}
                    <div className="flex flex-col gap-2">
                        <h3 className="font-bold">Màu sắc</h3>
                        <ul className="flex items-center gap-3">
                            {
                                variant?.attributes.map((attribute, index) => {
                                    const isActive = index === colorIdx
                                    return (
                                        <li>
                                            {
                                                attribute.stock > 0 && 
                                                <Button
                                                    variant="outline"
                                                    size="lg"
                                                    onClick={() => handleSelectColor(index)}
                                                    className={cn(
                                                        "flex h-auto min-w-[120px] flex-col items-center gap-0.5 rounded-lg px-4 py-2",
                                                        isActive && "border-blue-600 bg-blue-50 text-blue-600 hover:text-blue-700"
                                                    )}
                                                >
                                                    <span className="text-sm font-medium">{attribute.color}</span>
                                                </Button>
                                            }
                                        </li>
                                    )
                                })
                            }
                        </ul>
                    </div>

                    <div className="space-y-3">
                        <h3 className="font-bold">Số lượng</h3>

                        <div className="flex items-center gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                size="icon"
                                onClick={() => setQty(qty - 1)}
                                disabled={qty <= 1}
                            >
                                <Minus className="h-4 w-4" />
                            </Button>

                            <Input
                                type="number"
                                min={1}
                                max={maxQty}
                                value={qty}
                                onChange={(e) => setQty(parseInt(e.target.value, 10))}
                                onBlur={(e) => {
                                    if (!e.target.value) setQty(1);
                                }}
                                className="w-16 text-center [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                            />

                            <Button
                                type="button"
                                variant="outline"
                                size="icon"
                                onClick={() => setQty(qty + 1)}
                                disabled={qty >= maxQty}
                            >
                                <Plus className="h-4 w-4" />
                            </Button>

                            <span className="text-sm text-muted-foreground">Còn {maxQty} sản phẩm</span>
                        </div>
                    </div>

                    <div className="flex w-full items-center gap-3">
                        <Button
                            variant="outline"
                            size="lg"
                            className="h-12 flex-1 gap-2 rounded-xl border-2 border-blue-800 text-base font-semibold text-blue-600 transition-all hover:bg-blue-50 hover:text-blue-700 active:scale-[0.98]"
                            onClick={handleAddToCart}
                        >
                            <ShoppingBasket className="h-5 w-5" />
                            Thêm vào giỏ hàng
                        </Button>

                        <Button
                            size="lg"
                            className="h-12 flex-1 rounded-xl bg-blue-800 text-base font-semibold text-white transition-all hover:bg-blue-700 active:scale-[0.98]"
                            onClick={() => {
                                localStorage.setItem('selected',
                                    JSON.stringify([
                                        {
                                            productId: product?._id,
                                            sku: variant.sku,
                                            color: attribute.color,
                                            quantity: qty,
                                            price: variant.salePrice || variant.price,
                                            name: product?.name,
                                            image: product?.image,
                                        },
                                    ])
                                )
                                window.location.href = '/checkout'
                            }}
                        >
                            Mua ngay
                        </Button>
                    </div>
                </div>
            </div>

            {
                related.length !== 0 && (
                    <section className="mt-10">
                        <h2 className="mb-4 text-xl font-bold md:text-2xl">Sản phẩm liên quan</h2>

                        <Carousel
                            opts={{ align: "start", loop: related.length > 4 }}
                            className="w-full"
                        >
                            <CarouselContent className="-ml-3 md:-ml-4">
                            {related.map((r) => (
                                <CarouselItem
                                key={r._id}
                                className="basis-1/2 pl-3 md:basis-1/3 md:pl-4 lg:basis-1/4"
                                >
                                <ProductCard product={r} />
                                </CarouselItem>
                            ))}
                            </CarouselContent>

                            <CarouselPrevious className="-left-3 hidden md:flex" />
                            <CarouselNext className="-right-3 hidden md:flex" />
                        </Carousel>
                    </section>
                )
            }

            <h2 className="pt-4 text-xl font-bold">Đặc điểm nổi bậc của {product?.name}</h2>
            <FormatDesc html={product?.description} />

            <ProductReviews
                reviews={reviews}
                product={product}
            />
        </div>
    )
}

export default ProductDetail