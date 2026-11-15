import type { Post } from "@/types/other"
import { Card, CardContent } from "../ui/card"
import { useMemo } from "react";
import { Link } from "react-router-dom";
import { usePostStore } from "@/stores/usePostStore";

interface PostProps {
    post: Post;
}

interface PostHomePageProps {
    posts: Post[];
}

export const PostCard = ({ post }: PostProps) => {
    const stripHtml = (html: string) => {
    const doc = new DOMParser().parseFromString(html, "text/html");
        return (doc.body.textContent ?? "").replace(/\s+/g, " ").trim();
    };

    // trong component
    const excerpt = useMemo(() => stripHtml(post.content ?? ""), [post.content]);

    const increaseCountView = usePostStore(s => s.increaseCountView)

    return (
        <Link to={`/blog/${post.slug}`} onClick={() => {
            increaseCountView(post._id)
            window.scrollTo({ top: 0, behavior: 'smooth' })
        }}>
            <Card className="h-full overflow-hidden">
                <CardContent className="space-y-2">
                    <img
                        src={post.thumbnail?.url}
                        alt={post.title}
                        className="aspect-video w-full rounded-md object-cover"
                    />
                    <p className="line-clamp-2 text-base font-bold">{post.title}</p>
                    <p className="line-clamp-5 text-sm text-gray-600">{excerpt}</p>
                </CardContent>
            </Card>
        </Link>
    )
}

const PostHomePage = ({ posts }: PostHomePageProps) => {
    return (
        <div className="max-w-[1250px] mx-auto space-y-4">
            {
                posts.length !== 0 && (
                    <>
                        <h2 className="text-xl font-bold">Tin tức công nghệ</h2>
                        <ul className="grid grid-cols-2 lg:grid-cols-3 gap-3">
                            {
                                posts.map(post => {
                                    return (
                                        <li key={post._id}>
                                            <PostCard post={post}/>
                                        </li>   
                                    )
                                })
                            }
                        </ul>
                    </>
                )
            }
        </div>
    )
}

export default PostHomePage