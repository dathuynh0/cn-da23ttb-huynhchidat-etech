import api from "@/lib/axios"

export const postService = {
    getAllPost: async (page: number) => {
        const response = await api.get(`/admin/posts?page=${page}`, { withCredentials: true })

        return response.data
    },

    createPost: async (
        title: string,
        content: string,
        thumbnail: FileList,
        tags: string
    ) => {
        const formData = new FormData()

        formData.append('title', title)
        formData.append('content', content)
        if (thumbnail) {
            formData.append('thumbnail', thumbnail[0])
        }
        formData.append('tags', tags)

        const response = await api.post('/admin/posts/', formData, { withCredentials: true })

        return response.data
    },

    updatePost: async (
        postId: string,
        title: string,
        content: string,
        status: string,
        thumbnail: FileList,
        tags: string
    ) => {
        const formData = new FormData()

        formData.append('postId', postId)
        formData.append('title', title)
        formData.append('content', content)
        formData.append('status', status)
        if (thumbnail) {
            formData.append('thumbnail', thumbnail[0])
        }
        formData.append('tags', tags)

        const response = await api.put(`/admin/posts/`, formData, { withCredentials: true })

        return response.data
    },

    deletePost: async (postId: string) => {
        const response = await api.delete(`/admin/posts/${postId}`, { withCredentials: true })

        return response.data
    },

    getAllPostUser: async (page: number, tag: string) => {
        const response = await api.get(`/posts`, {
            params: {
                page,
                tag: tag ?? undefined
            }
        })

        return response.data
    },
    
    getPostBySlug: async (slug: string) => {
        const response = await api.get(`/posts/${slug}`)

        return response.data
    },

    increaseCountView: async (postId: string) => {
        await api.patch(`/posts/increase`, {
            postId
        })
    },

    likePost: async (postId: string) => {
        const response = await api.patch(`/posts/${postId}/like`, {}, { withCredentials: true })

        return response.data
    },

    dislikePost: async (postId: string) => {
        const response = await api.patch(`/posts/${postId}/dislike`, {}, { withCredentials: true })

        return response.data
    }
}