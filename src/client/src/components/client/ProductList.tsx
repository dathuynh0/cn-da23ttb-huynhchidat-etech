import type { Variant } from "@/types/other";
import { Card, CardContent, CardFooter } from "../ui/card"
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "../ui/carousel";
import { Link } from "react-router-dom";
import { Badge } from "../ui/badge";
import { ShoppingCart, Star } from "lucide-react";
import { Button } from "../ui/button";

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
    variants: Variant;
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
    return (
        <Card className="group/card flex h-full flex-col overflow-hidden rounded-xl border py-0 gap-0 shadow-sm transition-all duration-300 hover:border-blue-600 hover:shadow-lg">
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
                    MSP: {product.variants[0]?.sku}
                </span>

                <h3 className="line-clamp-2 min-h-[2rem] font-semibold leading-snug transition-colors group-hover/card:text-primary">
                    {product.name}
                </h3>

                <div>
                    {
                        product.variants[0]?.salePrice ?
                        (
                            <div className="flex items-center gap-2">
                                <p className="text-red-700 font-bold text-lg">{Number(product.variants[0]?.salePrice).toLocaleString('vi-VN')}đ</p>
                                <span className="text-xs text-muted-foreground font-normal line-through">{Number(product.variants[0]?.price).toLocaleString('vi-VN')}đ</span>
                            </div>
                        )
                        :
                        (
                            <div>
                                <p className="text-lg text-red-700 font-bold">{Number(product.variants[0]?.price).toLocaleString('vi-VN')}đ</p>
                            </div>
                        )
                    }
                </div>

                <div className="flex items-center gap-1 text-xs">
                    <Star className="h-3.5 w-3.5 fill-yellow-400 text-yellow-400" />
                    <span className="font-medium">{product.ratingAvg.toFixed(1)}</span>
                </div>
            </CardContent>
        </Card>
    )
}

// Sản phẩm bán chạy
const ProductList = ({ data, title }: ProductListProps) => {
    const isHot = title === 'Sản phẩm bán chạy'

    return (
        <div className={`group/list relative p-2 lg:p-4 lg:rounded-lg mx-auto max-w-[1250px] space-y-4 ${isHot ? 'bg-red-800' : ''}`}>
            <h2 className={`text-2xl font-bold ${isHot ? 'text-white' : ''}`}>{title}</h2>
            <Carousel>
                <CarouselContent>
                    {
                        data?.map(product => {
                            return (
                                <CarouselItem key={product._id} className="basis-1/2 lg:basis-1/4">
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