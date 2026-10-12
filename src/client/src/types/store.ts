import type { User } from "./user"
import type { Category } from "./category"

export interface AuthState {
    accessToken: string | null;
    user: User | null;
    loading: boolean;

    register: (
        username: string,
        email: string,
        password: string,
        fullName: string
    ) => Promise<boolean>;
    login: (
        username: string,
        password: string
    ) => Promise<boolean>;
    logout: () => Promise<void>;
    fetchMe: () => Promise<void>;
    refresh: () => Promise<void>;
    clearState: () => void;
}

export interface CategoryState {
    categories: Category[];
    categoryLoading: boolean;

    getCategories: () => Promise<void>;
    createCategory: (
        name: string,
        description: string,
        parentId: string,
        image: FileList
    ) => Promise<void>;
    deleteCategory: (categoryId: string) => Promise<void>;
}