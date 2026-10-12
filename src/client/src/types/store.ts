import type { User } from "./user";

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
    clearState: () => void
} 