import api from "@/lib/axios"

export const chatBotService = {
    fetchMessage: async () => {
        const response = await api.get('/chats')

        return response.data
    },

    createMessage: async (userId: string, message: string) => {
        const response = await api.post('/chats', {
            userId,
            message
        })

        return response.data
    },

    refreshChat: async () => {
        await api.delete('/chats/refresh')
    }
}