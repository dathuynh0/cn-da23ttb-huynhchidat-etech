import { usePostStore } from "@/stores/usePostStore"
import type { Post } from "@/types/other"
import { Link } from "react-router-dom"

interface PostRelatedProps {
    post: Post
}

const PostRelated = ({ post }: PostRelatedProps) => {
    const increaseCountView = usePostStore(s => s.increaseCountView)

    return (
        <Link
            to={`/blog/${post.slug}`}
            onClick={() => {
                increaseCountView(post._id)
                window.scrollTo({ top: 0, behavior: "smooth" })
            }}
            className="group border flex gap-3 rounded-lg p-2 transition-colors hover:bg-muted"
        >
            <div className="h-20 w-28 shrink-0 overflow-hidden rounded-md bg-muted">
                <img
                    src={post.thumbnail?.url || "/placeholder.png"}
                    alt={post.title}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
            </div>

            <div className="flex min-w-0 flex-1 flex-col space-y-2">
                <h4 className="line-clamp-2 text-sm font-semibold leading-snug group-hover:text-blue-800">
                    {post.title}
                </h4>
                <span className="text-xs text-muted-foreground">
                    Ngày viết: {new Date(post.createdAt).toLocaleDateString("vi-VN")}
                </span>
            </div>
        </Link>
    )
}

export default PostRelated