import type { Variant } from "@/types/other";
import { Card, CardContent, CardFooter } from "../ui/card"
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "../ui/carousel";
import { Link } from "react-router-dom";
import { Badge } from "../ui/badge";
import { Heart, ShoppingCart, Star } from "lucide-react";
import { useProductStore } from "@/stores/useProductStore";
import { useCategoryStore } from "@/stores/useCategoryStore";
import { useMemo } from "react";
import { useFavoriteStore } from "@/stores/useFavoriteStore";

interface Product {
    _id: string;
    name: string;
    slug: string;
    categoryId: {
        name: string;
    }
    image: {
        url: string;
    },
    ratingAvg: number;
    variants: Variant[];
}

interface ProductCardProps {
  product: Product;
}

interface ProductListProps {
    data: Product[];
    title: string;
}

const navBtn =
    'absolute z-10 hidden group-hover/list:flex h-8 w-8 bg-white text-gray-900 ' +
    'border border-gray-200 shadow-lg hover:bg-gray-100 hover:scale-110 transition-transform'

export const ProductCard = ({ product }: ProductCardProps) => {
    const countViewProduct = useProductStore(s => s.countViewProduct)
    const isFavorite = useFavoriteStore(s =>
        s.favorites.some(f =>
            f.productId === product._id &&
            f.variantId === (product.variants.find(v => v.main) ?? product.variants[0])?._id
        )
    )
    const toggleFavorite = useFavoriteStore(s => s.toggleFavorite)

    // Ưu tiên biến thể chính, nếu không có thì lấy biến thể đầu tiên
    const variant = product.variants.find(v => v.main === true) ?? product.variants[0];
    const price = variant?.price ?? 0;
    const salePrice = variant?.salePrice ?? 0;

    const hasDiscount = salePrice > 0 && salePrice < price;
    const discountPercent = hasDiscount
        ? Math.round(((price - salePrice) / price) * 100)
        : 0;

    return (
        <Card onClick={() => countViewProduct(product._id)} className="relative group/card flex h-full flex-col overflow-hidden rounded-xl border py-0 gap-0 shadow-sm transition-all duration-300 hover:border-blue-600 hover:shadow-lg">
            <button
                type="button"
                onClick={(e) => {
                    e.stopPropagation(); // không tính là lượt xem sản phẩm
                    if (variant) toggleFavorite(product._id, variant._id);
                }}
                aria-label={isFavorite ? "Bỏ yêu thích" : "Thêm vào yêu thích"}
                aria-pressed={isFavorite}
                className="absolute top-2 left-2 z-10 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-white/90 shadow transition-transform hover:scale-110"
            >
                <Heart
                    className={`h-4 w-4 transition-colors ${
                        isFavorite ? "fill-red-600 text-red-600" : "text-gray-500"
                    }`}
                />
            </button>

            {hasDiscount && (
                <span className="absolute top-2 right-2 z-10 rounded-full bg-red-600 px-2 py-0.5 text-xs font-bold text-white shadow">
                    -{discountPercent}%
                </span>
            )}

            <a href={`/products/${product.slug}`} className="flex aspect-square w-full items-center justify-center overflow-hidden bg-white">
                <img
                    src={product.image.url}
                    alt={product.name}
                    loading="lazy"
                    className="h-full w-full object-contain p-4 lg:p-8 transition-transform duration-300 group-hover/card:scale-105"
                />
            </a>

            <CardContent className="flex flex-1 flex-col gap-2 p-4">
                <span className="text-xs text-muted-foreground">
                    MSP: {variant?.sku}
                </span>

                <h3 className="line-clamp-2 min-h-[2rem] font-semibold leading-snug transition-colors group-hover/card:text-primary">
                    {product.name}
                </h3>

                <div className="flex items-center gap-2">
                    <p className="text-lg font-bold text-red-700">
                        {Number(hasDiscount ? salePrice : price).toLocaleString('vi-VN')}đ
                    </p>
                    {hasDiscount && (
                        <span className="text-xs font-normal text-muted-foreground line-through">
                            {Number(price).toLocaleString('vi-VN')}đ
                        </span>
                    )}
                </div>

                <div className="flex items-center gap-1 text-xs">
                    <Star className="h-3.5 w-3.5 fill-yellow-400 text-yellow-400" />
                    <span className="font-medium">{product.ratingAvg.toFixed(1)}</span>
                </div>
            </CardContent>
        </Card>
    )
}

const CategoryCard = ({ url, name, slug }: { url: string; name: string; slug: string }) => {
    return (
        <Link
            to={`/collections/${slug}`}
            className="bg-white p-2 border rounded-md flex items-center gap-1"
        >
            <img className="size-10 object-cover" src={url} alt={name} />
            <p className="font-medium">{name}</p>
        </Link>
    )
}

const ProductList = ({ data, title }: ProductListProps) => {
    const isHot = title === 'Sản phẩm bán chạy'

    const categories = useCategoryStore(s => s.categories)
    const parentCategory = useMemo(
        () => categories.find(c => c.name.trim().toLowerCase() === title.trim().toLowerCase()),
        [categories, title]
    )

    return (
        <div className={`group/list relative p-2 lg:p-4 lg:rounded-lg mx-auto max-w-[1250px] space-y-4 ${isHot ? 'bg-red-800' : ''}`}>
            <h2 className={`text-2xl font-bold ${isHot ? 'text-white' : ''}`}>{title}</h2>
            {!!parentCategory?.children?.length && (
                <div className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                    {parentCategory.children.map(category => (
                        <Link
                            key={category._id}
                            to={`/collections/${category.slug}`}
                            className="flex shrink-0 items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 transition-colors hover:border-blue-600 hover:text-blue-600"
                            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                        >
                            {category.image?.url && (
                                <img
                                    src={category.image.url}
                                    alt={category.name}
                                    className="h-5 w-5 object-contain"
                                />
                            )}
                            {category.name}
                        </Link>
                    ))}
                </div>
            )}
            <Carousel>
                <CarouselContent>
                    {
                        data?.map(product => {
                            return (
                                <CarouselItem key={product._id} className="basis-1/2 lg:basis-1/5">
                                    <ProductCard product={product} />
                                </CarouselItem>
                            )
                        })
                    }
                </CarouselContent>
                <CarouselPrevious className={`left-0 ${navBtn}`} />
                <CarouselNext className={`right-0 ${navBtn}`} />
            </Carousel>
        </div>
    )
}

export default ProductList