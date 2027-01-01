import { create } from "zustand";
import { favoriteService } from "@/services/favoriteService";
import type { FavoriteState } from "@/types/store";
import { toast } from "sonner";

export const useFavoriteStore = create<FavoriteState>()((set, get) => ({
    favorites: [],
    loading: false,
    pendingIds: [],

    fetchFavorites: async () => {
        set({ loading: true });
        try {
            const favorites = await favoriteService.getFavorites();
            set({ favorites });
        } catch (error) {
            console.error("Lỗi fetchFavorites:", error);
        } finally {
            set({ loading: false });
        }
    },

    toggleFavorite: async (productId, variantId) => {
        if (get().pendingIds.includes(variantId)) return;
        set((s) => ({ pendingIds: [...s.pendingIds, variantId] }));

        try {
            const existing = get().favorites.find((f) => f.variantId === variantId);
            if (existing) {
                await get().removeFavorite(existing._id);
                toast.success("Đã xóa khỏi danh sách yêu thích");
            } else {
                await favoriteService.addFavorite(productId, variantId);
                await get().fetchFavorites();
                toast.success("Đã thêm vào danh sách yêu thích");
            }
        } catch (error) {
            console.error("Lỗi toggleFavorite:", error);
        } finally {
            set((s) => ({ pendingIds: s.pendingIds.filter((id) => id !== variantId) }));
        }
    },

    removeFavorite: async (favoriteId) => {
        try {
            await favoriteService.deleteFavorite(favoriteId);
            set((s) => ({ favorites: s.favorites.filter((f) => f._id !== favoriteId) }));
        } catch (error) {
            console.error("Lỗi removeFavorite:", error);
        }
    },

    clearFavorites: () => set({ favorites: [], pendingIds: [] }),
}));