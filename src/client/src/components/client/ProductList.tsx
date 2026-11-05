import type { Variant } from "@/types/other";
import { Card, CardContent, CardFooter } from "../ui/card"
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "../ui/carousel";
import { Link } from "react-router-dom";
import { Badge } from "../ui/badge";
import { Star } from "lucide-react";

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

const ProductCard = ({ product }: ProductCardProps) => {
    return (
        <Card className="group overflow-hidden rounded-xl border py-0 gap-0 shadow-sm transition-all duration-300 hover:border-blue-600 hover:shadow-lg">
            <a href={product.slug} className="block">
                <div className="flex aspect-square w-full items-center justify-center bg-white group-hover:scale-102 transition-transform duration-300">
                    <img
                        src={product.image.url}
                        alt={product.name}
                        loading="lazy"
                        className="max-h-full max-w-full object-cover"
                    />
                </div>

                <CardContent className="space-y-2 p-4">
                    <span className="text-xs text-muted-foreground">
                        MSP: {product.variants[0]?.sku}
                    </span>

                    <h3 className="line-clamp-2 font-semibold leading-snug transition-colors group-hover:text-primary">
                        {product.name}
                    </h3>

                    <div className="flex items-center gap-1 text-xs">
                        <Star className="h-3.5 w-3.5 fill-yellow-400 text-yellow-400" />
                        <span className="font-medium">{product.ratingAvg.toFixed(1)}</span>
                    </div>
                </CardContent>
            </a>
        </Card>
    )
}


const ProductList = ({ data, title }: ProductListProps) => {
    return (
        <div className="mx-auto max-w-[1250px] space-y-4">
            <h2>{title}</h2>
            <Carousel>
                <CarouselContent>
                    {
                        data?.map(product => {
                            return (
                                <CarouselItem key={product._id} className="basis-1/2 lg:basis-1/4">
                                    <ProductCard product = {product} />
                                </CarouselItem>
                            )
                        })
                    }
                </CarouselContent>
                <CarouselPrevious/>
                <CarouselNext/>
            </Carousel>
        </div>
    )
}

export default ProductList