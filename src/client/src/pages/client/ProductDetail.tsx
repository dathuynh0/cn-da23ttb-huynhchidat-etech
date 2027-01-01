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
import type { Product } from "@/types/other"
import { cn } from "cn"
import { ChevronLeft, ChevronRight, CreditCard, Minus, Plus, RefreshCcw, ShieldCheck, ShoppingBasket, Star, Truck } from "lucide-react"
import { useEffect, useMemo, useState } from "react"
import { useParams } from "react-router-dom"
import { toast } from "sonner"

// Nội dung mẫu: hãy sửa cho đúng chính sách thực tế của cửa hàng
const POLICIES = [
    { icon: Truck, title: "Giao hàng toàn quốc", desc: "Giao tận nơi, kiểm tra khi nhận" },
    { icon: ShieldCheck, title: "Bảo hành chính hãng", desc: "Bảo hành 12 tháng" },
    { icon: RefreshCcw, title: "Đổi trả dễ dàng", desc: "Đổi mới trong 7 ngày nếu lỗi" },
    { icon: CreditCard, title: "Thanh toán linh hoạt", desc: "COD hoặc chuyển khoản" },
]

const formatPrice = (value: number) => `${value.toLocaleString('vi-VN')}đ`

const ProductDetail = () => {
    const { slug } = useParams<{ slug: string }>()

    const { getProductBySlug, productLoading } = useProductStore()
    const reviews = useReviewStore(s => s.reviews)
    const getReviewOfProduct = useReviewStore(s => s.getReviewOfProduct)

    const addToCart = useCartStore(s => s.addToCart)
    const accessToken = useAuthStore(s => s.accessToken)

    const [product, setProduct] = useState<Product | null>(null)
    const [related, setRelated] = useState<Product[]>([])
    const [loadedSlug, setLoadedSlug] = useState<string | null>(null)

    const [activeImg, setActiveImg] = useState(0)
    const [variantIdx, setVariantIdx] = useState(0)
    const [colorIdx, setColorIdx] = useState(0)
    const [qty, setQty] = useState(1)

    // Vị trí màu đầu tiên còn hàng
    const firstInStock = (p: Product | null, vIdx: number) =>
        Math.max(0, p?.variants?.[vIdx]?.attributes.findIndex(a => a.stock > 0) ?? 0)

    useEffect(() => {
        if (!slug) return

        const fetchProduct = async () => {
            try {
                const data = await getProductBySlug(slug)
                const p: Product | null = data?.product ?? null
                setProduct(p)
                setRelated(data?.related ?? [])
                setActiveImg(0)
                setVariantIdx(0)
                setColorIdx(firstInStock(p, 0))
                setQty(1)
            } finally {
                setLoadedSlug(slug)
            }
        }
        fetchProduct()
    }, [slug])

    useEffect(() => {
        if (!product) return

        getReviewOfProduct(product._id)
        document.title = product.name
    }, [product])

    const images = useMemo(() => {
        if (!product) return []
        return product.images?.length ? product.images : [product.image]
    }, [product])

    const rating = Number(product?.ratingAvg) || 0
    const variant = product?.variants?.[variantIdx] ?? product?.variants?.[0]
    const attribute = variant?.attributes[colorIdx]

    const price = Number(variant?.price) || 0
    const salePrice = Number(variant?.salePrice) || 0
    const hasDiscount = salePrice > 0 && salePrice < price
    const finalPrice = hasDiscount ? salePrice : price
    const discountPercent = hasDiscount ? Math.round(((price - salePrice) / price) * 100) : 0

    const stock = Number(attribute?.stock) || 0
    const soldOut = stock <= 0

    const changeQty = (value: number) => {
        setQty(Math.min(Math.max(value || 1, 1), Math.max(stock, 1)))
    }

    const handleSelectVariant = (index: number) => {
        setVariantIdx(index)
        setColorIdx(firstInStock(product, index)) // đổi phiên bản thì chọn lại màu
        setQty(1)
    }

    const handleSelectColor = (index: number) => {
        setColorIdx(index)
        setQty(1)
    }

    const handleAddToCart = async () => {
        if (!product || !variant || !attribute || soldOut) return

        if (accessToken) {
            await addToCart(product._id, variant.sku, attribute.color, qty)
            return
        }

        const cart: ItemCart[] = JSON.parse(localStorage.getItem('cart') || '[]')

        const existed = cart.some((c: any) =>
            c.productId?._id === product._id &&
            c.sku === variant.sku &&
            c.color === attribute.color
        )
        if (existed) {
            toast.error('Sản phẩm đã có trong giỏ')
            return
        }

        cart.push({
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
            price: finalPrice
        })

        localStorage.setItem('cart', JSON.stringify(cart))
        toast.success('Thêm vào giỏ hàng thành công')
        window.location.reload()
    }

    const handleBuyNow = () => {
        if (!product || !variant || !attribute || soldOut) return

        localStorage.setItem('selected', JSON.stringify([
            {
                productId: product._id,
                sku: variant.sku,
                color: attribute.color,
                quantity: qty,
                price: finalPrice,
                name: product.name,
                image: product.image,
            },
        ]))
        window.location.href = '/checkout'
    }

    if (productLoading || loadedSlug !== slug) {
        return (
            <div className="flex min-h-[50vh] items-center justify-center gap-3">
                <Spinner /> <p>Đang tải dữ liệu...</p>
            </div>
        )
    }

    if (!product) {
        return <p className="py-20 text-center text-muted-foreground">Không tìm thấy sản phẩm</p>
    }

    const details = [
        { label: "Tình trạng", value: soldOut ? "Hết hàng" : "Còn hàng" },
        { label: "Mã sản phẩm", value: variant?.sku },
        { label: "Danh mục", value: product.categoryId?.name },
        { label: "RAM", value: variant?.ram },
        { label: "Bộ nhớ", value: variant?.storage },
        { label: "Màu đang chọn", value: attribute?.color },
    ].filter(item => item.value)

    return (
        <div className="mx-auto w-full max-w-[1250px] space-y-6 p-3 sm:p-4">
            {/* Breadcrumb */}
            <Breadcrumb className="text-sm text-muted-foreground">
                <BreadcrumbList>
                    <BreadcrumbItem>
                        <BreadcrumbLink href="/">Trang chủ</BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                        <BreadcrumbLink href={`/collections/${product.categoryId?.slug}`}>
                            {product.categoryId?.name}
                        </BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem className="min-w-0">
                        <BreadcrumbPage className="line-clamp-1">{product.name}</BreadcrumbPage>
                    </BreadcrumbItem>
                </BreadcrumbList>
            </Breadcrumb>

            {/* Mobile: ảnh → mua hàng → thông số. Desktop: 2 cột */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:grid-rows-[auto_1fr]">
                {/* Ảnh */}
                <div className="min-w-0 space-y-3 lg:col-start-1 lg:row-start-1">
                    <Card className="group relative bg-white p-3 sm:p-4">
                        {images.length > 1 && (
                            <>
                                <Button
                                    title="Hình ảnh trước"
                                    size="icon"
                                    variant="outline"
                                    onClick={() => setActiveImg(activeImg - 1)}
                                    disabled={activeImg === 0}
                                    className="absolute left-2 top-1/2 z-10 h-9 w-9 -translate-y-1/2 rounded-full bg-white shadow-md hover:bg-gray-100 lg:hidden lg:group-hover:flex"
                                >
                                    <ChevronLeft />
                                </Button>
                                <Button
                                    title="Hình ảnh tiếp theo"
                                    size="icon"
                                    variant="outline"
                                    onClick={() => setActiveImg(activeImg + 1)}
                                    disabled={activeImg === images.length - 1}
                                    className="absolute right-2 top-1/2 z-10 h-9 w-9 -translate-y-1/2 rounded-full bg-white shadow-md hover:bg-gray-100 lg:hidden lg:group-hover:flex"
                                >
                                    <ChevronRight />
                                </Button>
                            </>
                        )}
                        <div className="relative flex aspect-square items-center justify-center sm:aspect-[4/3]">
                            {hasDiscount && (
                                <span className="absolute right-0 top-0 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-red-600 text-xs font-bold text-white shadow">
                                    -{discountPercent}%
                                </span>
                            )}
                            <img
                                src={images[activeImg]?.url}
                                alt={product.name}
                                className="h-full w-full object-contain"
                            />
                        </div>
                    </Card>

                    {images.length > 1 && (
                        <div className="flex gap-2 overflow-x-auto pb-1">
                            {images.map((img, i) => (
                                <Button
                                    variant="ghost"
                                    key={i}
                                    onClick={() => setActiveImg(i)}
                                    className={cn(
                                        "h-14 w-14 shrink-0 rounded-lg border-2 p-1 transition-colors sm:h-16 sm:w-16",
                                        i === activeImg ? "border-blue-600" : "hover:border-gray-400"
                                    )}
                                >
                                    <img src={img.url} alt="" className="h-full w-full object-contain" />
                                </Button>
                            ))}
                        </div>
                    )}
                </div>

                {/* Thông tin mua hàng */}
                <div className="min-w-0 space-y-5 lg:col-start-2 lg:row-span-2 lg:row-start-1">
                    <div className="space-y-2">
                        <h1 className="break-words text-xl font-bold md:text-2xl">
                            {product.name} {variant?.ram} {variant?.storage}
                        </h1>
                        <div className="flex flex-wrap items-center gap-2 text-sm">
                            <Star className={cn("h-4 w-4", rating > 0 ? "fill-yellow-400 text-yellow-400" : "text-gray-300")} />
                            <span className="font-medium">{rating > 0 ? rating.toFixed(1) : 'Chưa có đánh giá'}</span>
                            {!!product.ratingCount && <span className="text-muted-foreground">({product.ratingCount} đánh giá)</span>}
                        </div>
                    </div>

                    {/* Giá */}
                    <div className="rounded-xl bg-red-50 p-4 dark:bg-red-950/30">
                        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                            <p className="text-2xl font-bold text-red-600 sm:text-3xl">{formatPrice(finalPrice)}</p>
                            {hasDiscount && <p className="text-muted-foreground line-through">{formatPrice(price)}</p>}
                        </div>
                        {hasDiscount && (
                            <p className="mt-1 text-sm text-red-600">Tiết kiệm {formatPrice(price - salePrice)}</p>
                        )}
                    </div>

                    {/* Phiên bản */}
                    {!!product.variants?.length && (
                        <div className="space-y-2">
                            <h3 className="font-bold">Phiên bản</h3>
                            <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                                {product.variants.map((v, index) => (
                                    <li key={v._id}>
                                        <Button
                                            variant="outline"
                                            onClick={() => handleSelectVariant(index)}
                                            className={cn(
                                                "h-auto min-h-14 w-full flex-col gap-0.5 whitespace-normal px-2 py-2",
                                                index === variantIdx && "border-2 border-blue-600 bg-blue-50 text-blue-700"
                                            )}
                                        >
                                            <span className="break-all text-sm font-medium">
                                                {[v.ram, v.storage].filter(Boolean).join(' ') || v.sku}
                                            </span>
                                            <span className="text-xs text-muted-foreground">
                                                {formatPrice(Number(v.salePrice) || Number(v.price) || 0)}
                                            </span>
                                        </Button>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}

                    {/* Màu sắc */}
                    <div className="space-y-2">
                        <h3 className="font-bold">Màu sắc</h3>
                        <ul className="flex flex-wrap gap-2">
                            {variant?.attributes.map((a, index) => (
                                <li key={a.color}>
                                    <Button
                                        variant="outline"
                                        size="lg"
                                        disabled={a.stock <= 0}
                                        onClick={() => handleSelectColor(index)}
                                        className={cn(
                                            "min-w-24 rounded-lg px-4 sm:min-w-28",
                                            index === colorIdx && "border-2 border-blue-600 bg-blue-50 text-blue-700",
                                            a.stock <= 0 && "line-through"
                                        )}
                                    >
                                        {a.color}
                                    </Button>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Số lượng */}
                    <div className="space-y-2">
                        <h3 className="font-bold">Số lượng</h3>
                        <div className="flex flex-wrap items-center gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                size="icon"
                                onClick={() => changeQty(qty - 1)}
                                disabled={qty <= 1}
                            >
                                <Minus className="h-4 w-4" />
                            </Button>
                            <Input
                                type="number"
                                min={1}
                                max={stock}
                                value={qty}
                                disabled={soldOut}
                                onChange={(e) => changeQty(parseInt(e.target.value, 10))}
                                className="w-16 text-center [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                            />
                            <Button
                                type="button"
                                variant="outline"
                                size="icon"
                                onClick={() => changeQty(qty + 1)}
                                disabled={qty >= stock}
                            >
                                <Plus className="h-4 w-4" />
                            </Button>
                            <span className="text-sm text-muted-foreground">
                                {soldOut ? "Hết hàng" : `Còn ${stock} sản phẩm`}
                            </span>
                        </div>
                    </div>

                    {/* Nút mua: dính đáy màn hình trên mobile */}
                    <div className="sticky bottom-0 z-20 flex w-full gap-2 bg-background py-3 sm:gap-3 lg:static lg:py-0">
                        <Button
                            variant="outline"
                            size="lg"
                            disabled={soldOut}
                            onClick={handleAddToCart}
                            className="h-12 flex-1 gap-2 rounded-xl border-2 border-blue-800 px-2 text-sm font-semibold text-blue-600 hover:bg-blue-50 hover:text-blue-700 active:scale-[0.98] sm:text-base"
                        >
                            <ShoppingBasket className="h-5 w-5" />
                            Thêm vào giỏ
                        </Button>
                        <Button
                            size="lg"
                            disabled={soldOut}
                            onClick={handleBuyNow}
                            className="h-12 flex-1 rounded-xl bg-blue-800 px-2 text-sm font-semibold text-white hover:bg-blue-700 active:scale-[0.98] sm:text-base"
                        >
                            Mua ngay
                        </Button>
                    </div>

                    {/* Chính sách */}
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        {POLICIES.map(({ icon: Icon, title, desc }) => (
                            <div key={title} className="flex items-start gap-3 rounded-xl border p-3">
                                <Icon className="h-5 w-5 shrink-0 text-blue-700" />
                                <div>
                                    <p className="text-sm font-semibold">{title}</p>
                                    <p className="text-xs text-muted-foreground">{desc}</p>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Thông tin nhanh */}
                    <Card className="gap-0 p-4">
                        <h3 className="mb-2 font-bold">Thông tin sản phẩm</h3>
                        <dl className="divide-y text-sm">
                            {details.map(item => (
                                <div key={item.label} className="flex justify-between gap-4 py-2">
                                    <dt className="text-muted-foreground">{item.label}</dt>
                                    <dd className="break-all text-right font-medium">{item.value}</dd>
                                </div>
                            ))}
                        </dl>
                    </Card>
                </div>

                {/* Thông số kỹ thuật */}
                <div className="min-w-0 overflow-x-auto lg:col-start-1 lg:row-start-2">
                    <ProductSpecifications specifications={variant?.specifications} />
                </div>
            </div>

            {related.length !== 0 && (
                <section>
                    <h2 className="mb-4 text-xl font-bold md:text-2xl">Sản phẩm liên quan</h2>
                    <Carousel opts={{ align: "start", loop: related.length > 6 }} className="w-full">
                        <CarouselContent className="-ml-3 md:-ml-4">
                            {related.map((r) => (
                                <CarouselItem
                                    key={r._id}
                                    className="basis-1/2 pl-3 sm:basis-1/3 md:basis-1/4 md:pl-4 lg:basis-1/5 xl:basis-1/6"
                                >
                                    <ProductCard product={r} />
                                </CarouselItem>
                            ))}
                        </CarouselContent>
                        <CarouselPrevious className="-left-3 hidden md:flex" />
                        <CarouselNext className="-right-3 hidden md:flex" />
                    </Carousel>
                </section>
            )}

            <section className="min-w-0 space-y-3 overflow-x-auto [&_img]:h-auto [&_img]:max-w-full">
                <h2 className="text-lg font-bold md:text-xl">Đặc điểm nổi bật của {product.name}</h2>
                <FormatDesc html={product.description} />
            </section>

            <ProductReviews reviews={reviews} product={product} />
        </div>
    )
}

export default ProductDetail