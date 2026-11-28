import api from "@/lib/axios"

export const chatBotService = {
    fetchMessage: async () => {
        const response = await api.get('/chats')

        return response.data
    },

    createMessage: async (message: string) => {
        const response = await api.post('/chats', {
            message
        })

        return response.data
    }
}