import FormatContentPost from "@/components/client/FormatContentPost"
import { PostCard } from "@/components/client/PostHomePage"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb"
import { usePostStore } from "@/stores/usePostStore"
import type { Post } from "@/types/other"
import { useEffect, useState } from "react"
import { useParams } from "react-router-dom"

const PostDetail = () => {
    const { slug } = useParams()
    const getPostBySlug = usePostStore(s => s.getPostBySlug)
    const [post, setPost] = useState<Post | null>(null)
    const [related, setRelated] = useState<Post[]>([])

    useEffect(() => {
        if (!slug) return;

        const fetchPost = async () => {
            const data = await getPostBySlug(slug);
            setPost(data.post);
            setRelated(data.related);
        };

        fetchPost();
    }, [slug]);

    console.log(post)
    return (
        <section className="max-w-[1250px] mx-auto p-4 space-y-6">
            <Breadcrumb>
                <BreadcrumbList>
                    <BreadcrumbItem>
                        <BreadcrumbLink href="/">
                            Trang chủ
                        </BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator/>
                    <BreadcrumbItem>
                        <BreadcrumbLink href="/posts">
                            Tin tức
                        </BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator/>
                    <BreadcrumbPage>
                        {post?.title}
                    </BreadcrumbPage>
                </BreadcrumbList>
            </Breadcrumb>
            
            <div className="space-y-4">
                <h1 className="text-2xl font-bold">{post?.title}</h1>
                <div className="flex gap-4 items-center">
                    <Avatar>
                        <AvatarImage
                            alt={post?.authorId.fullName}
                            src={post?.authorId.avatar.url || undefined}
                        />
                        <AvatarFallback>{post?.authorId.fullName.charAt(0).toUpperCase()}</AvatarFallback>
                    </Avatar>
                    <div className="flex flex-col">
                        <p className="font-bold text-blue-800">{post?.authorId.fullName}</p>
                        <span className="text-xs text-muted-foreground">Ngày viết: {new Date(post?.createdAt).toLocaleDateString('vi-VN')}</span>
                    </div>
                </div>
                <FormatContentPost html={post?.content}/>
                {/* các bài viết liên quan */}
                {
                    related.length !== 0 && (
                        <div className="space-y-4">
                            <h3 className="text-lg font-bold">Các bài viết liên quan</h3>
                            <ul className="grid grid-cols-1 lg:grid-cols-4">
                                {
                                    related.map(post => {
                                        return (
                                            <li key={post._id}>
                                                <PostCard post={post}/>
                                            </li>
                                        )
                                    })
                                }
                            </ul>
                        </div>
                    )
                }
            </div>
        </section>
    )
}

export default PostDetail