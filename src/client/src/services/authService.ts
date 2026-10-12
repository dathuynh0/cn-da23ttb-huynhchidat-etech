import api from "@/lib/axios";

export const authService = {
    register: async (
        username: string,
        email: string,
        password: string,
        fullName: string
    ) => {
        const response = await api.post('/auth/register', {
            username,
            email,
            password,
            fullName
        },
        {
            withCredentials: true
        })

        return response.data
    },

    login: async (
        username: string,
        password: string
    ) => {
        const response = await api.post('/auth/login', {
            username,
            password
        },
        {
            withCredentials: true
        })

        return response.data
    },

    logout: async () => {
        const response = await api.post('/auth/logout', {}, { withCredentials: true })

        return response.data
    },

    fetchMe: async () => {
        const response = await api.get('/users/me', { withCredentials: true })

        return response.data
    },

    refresh: async () => {
        const response = await api.post('/auth/refresh', {}, { withCredentials: true })

        return response.data
    }
}