import api from "@/lib/axios";
import type { FavoriteItem } from "@/types/other";

export const favoriteService = {
    getFavorites: async (): Promise<FavoriteItem[]> => {
        const res = await api.get("/favorites");
        return res.data.favorites;
    },

    addFavorite: async (productId: string, variantId: string) => {
        const res = await api.post("/favorites", { productId, variantId });
        return res.data;
    },

    deleteFavorite: async (favoriteId: string) => {
        const res = await api.delete(`/favorites/${favoriteId}`);
        return res.data;
    },
};