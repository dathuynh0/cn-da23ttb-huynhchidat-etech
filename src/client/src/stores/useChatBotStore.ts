import { chatBotService } from "@/services/chatBotService"
import type { ChatBotState } from "@/types/store"
import { toast } from "sonner"
import { create } from "zustand"
import { useAuthStore } from "./useAuthStore"
import type { ChatMessage } from "@/types/other"

export const useChatBotStore = create<ChatBotState>((set, get) => ({
    messages: [],
    chatLoading: false,

    clearChatState: () => {
        set({ messages: [] })
    },

    addMessage: (message, sender) => {
        const tempId = crypto.randomUUID()

        const user = useAuthStore.getState().user
        set((state) => ({
            messages: [...state.messages, {_id: tempId, userId: user._id,  message, sender }],
        }))
    },

    fetchMessage: async () => {
        try {
            set({ chatLoading: true })

            const { messages } = await chatBotService.fetchMessage()
            set({ messages })
        } catch (error: any) {
            console.error(error)
            toast.error(error.response.data.message)
        } finally {
            set({ chatLoading: false })
        }
    },

    createMessage: async (userId, content) => {
        set({ chatLoading: true })
        const userMessage: ChatMessage = {
            _id: crypto.randomUUID(),
            message: content,
            sender: 'user',
        }

        set((state) => ({
            messages: [...state.messages, userMessage]
        }))
        try {

            const { message: botMessage } = await chatBotService.createMessage(userId, content)

            set((state) => ({
            messages: [...state.messages, botMessage],
            }))
        } catch (error) {
            console.error(error)
            toast.error(error.response.data.message)
        } finally {
            set({ chatLoading: false })
        }
    },

    refreshChat: async () => {
        try {
            set({ chatLoading: true })
            await chatBotService.refreshChat()
            get().clearChatState()
            
        } catch (error) {
            console.error(error)
        } finally {
            set({ chatLoading: false })
        }
    },
}))