import { useEffect, useState } from "react";
import { Heart, Loader2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useFavoriteStore } from "@/stores/useFavoriteStore";
import FavoriteEmpty from '@/assets/favorite-enpty.webp'

const formatPrice = (value: number) => `${value.toLocaleString("vi-VN")}đ`;

const FavoritePage = () => {
    const favorites = useFavoriteStore(s => s.favorites);
    const pendingIds = useFavoriteStore(s => s.pendingIds);
    const fetchFavorites = useFavoriteStore(s => s.fetchFavorites);
    const toggleFavorite = useFavoriteStore(s => s.toggleFavorite);

    const [fetched, setFetched] = useState(false);

    useEffect(() => {
        fetchFavorites().finally(() => setFetched(true));
    }, [fetchFavorites]);

    if (!fetched && favorites.length === 0) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
        );
    }

    if (favorites.length === 0) {
        return (
            <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-4 text-center">
                <img className="h-48 w-48 object-contain" src={FavoriteEmpty} alt="Chưa có sản phẩm yêu thích" />
                <h2 className="text-xl font-semibold">Chưa có sản phẩm yêu thích</h2>
                <p className="text-sm text-muted-foreground">
                    Hãy bấm vào biểu tượng trái tim để lưu sản phẩm bạn thích.
                </p>
                <Button
                    variant="outline"
                >
                    <a href="/collections">Khám phá sản phẩm</a>
                </Button>
            </div>
        );
    }

    return (
        <div className="mx-auto w-full max-w-4xl px-4 py-8">
            <h1 className="mb-6 text-2xl font-bold">
                Sản phẩm yêu thích
                <span className="ml-2 text-base font-normal text-muted-foreground">
                    ({favorites.length})
                </span>
            </h1>

            <ul className="flex flex-col gap-3">
                {favorites.map(item => {
                    const price = item.variant?.price ?? 0;
                    const salePrice = item.variant?.salePrice ?? 0;
                    const hasDiscount = salePrice > 0 && salePrice < price;
                    const isPending = pendingIds.includes(item.variantId);

                    return (
                        <li
                            key={item._id}
                            className="flex items-center gap-4 rounded-xl border bg-card p-3 shadow-sm transition-colors hover:border-blue-600"
                        >
                            <a href={`/products/${item.slug}`} className="h-24 w-24 shrink-0 overflow-hidden rounded-lg bg-white">
                                <img
                                    src={item.image}
                                    alt={item.productName}
                                    loading="lazy"
                                    className="h-full w-full object-contain p-2"
                                />
                            </a>

                            <div className="min-w-0 flex-1">
                                <a href={`/products/${item.slug}`} className="line-clamp-2 font-semibold hover:text-primary">
                                    {item.productName}
                                </a>

                                {item.variant ? (
                                    <>
                                        <p className="text-xs text-muted-foreground">MSP: {item.variant.sku}</p>
                                        <div className="mt-1 flex flex-wrap items-center gap-2">
                                            <span className="text-lg font-bold text-red-700">
                                                {formatPrice(hasDiscount ? salePrice : price)}
                                            </span>
                                            {hasDiscount && (
                                                <span className="text-xs text-muted-foreground line-through">
                                                    {formatPrice(price)}
                                                </span>
                                            )}
                                        </div>
                                    </>
                                ) : (
                                    <p className="text-sm text-muted-foreground">Phiên bản không còn bán</p>
                                )}
                            </div>

                            <Button
                                variant="ghost"
                                size="icon"
                                disabled={isPending}
                                onClick={() => toggleFavorite(item.productId, item.variantId)}
                                aria-label={`Bỏ yêu thích ${item.productName}`}
                                className="shrink-0 text-muted-foreground hover:text-red-600"
                            >
                                {isPending
                                    ? <Loader2 className="h-4 w-4 animate-spin" />
                                    : <Trash2 className="h-4 w-4" />}
                            </Button>
                        </li>
                    );
                })}
            </ul>
        </div>
    );
};

export default FavoritePage;