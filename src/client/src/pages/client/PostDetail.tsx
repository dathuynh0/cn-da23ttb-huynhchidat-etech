import FormatContentPost from "@/components/client/FormatContentPost"
import LoginRequiredDialog from "@/components/client/LoginRequiredDialog"
import { PostCard } from "@/components/client/PostHomePage"
import PostRelated from "@/components/client/PostRelated"
import { getPageNumbers } from "@/components/client/ProductReviews"
import { AlertDialog } from "@/components/ui/alert-dialog"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb"
import { Button } from "@/components/ui/button"
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel"
import { Textarea } from "@/components/ui/textarea"
import { useAuthStore } from "@/stores/useAuthStore"
import { useCommentStore } from "@/stores/useCommentStore"
import { usePostStore } from "@/stores/usePostStore"
import type { Post } from "@/types/other"
import { cn } from "cn"
import { ChevronLeft, ChevronRight, Eye, Tag, ThumbsDown, ThumbsUp, Trash2 } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { useParams } from "react-router-dom"

const PostDetail = () => {
    const { slug } = useParams()
    const getPostBySlug = usePostStore(s => s.getPostBySlug)
    const likePost = usePostStore(s => s.likePost)
    const dislikePost = usePostStore(s => s.dislikePost)
    const user = useAuthStore(s => s.user)
    const accessToken = useAuthStore(s => s.accessToken)

    const comments = useCommentStore(s => s.comments)
    const getCommentOfPost = useCommentStore(s => s.getCommentOfPost)
    const createComment = useCommentStore(s => s.createComment)
    const deleteCommentForMe = useCommentStore(s => s.deleteCommentForMe)
    const deleteComment = useCommentStore(s => s.deleteComment)

    const [post, setPost] = useState<Post | null>(null)
    const [related, setRelated] = useState<Post[]>([])

    const [content, setContent] = useState('')

    const [page, setPage] = useState(1)
    const total = comments.length
    const totalPages = Math.max(1, Math.ceil(total / 4))
    const currentPage = Math.min(page, totalPages)
    const listRef = useRef(null)
    const handleChangePage = (newPage: number) => {
        if (newPage < 1 || newPage > totalPages || newPage === currentPage) return
        setPage(newPage)
        listRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
    const paginatedComment = comments.slice(
        (currentPage - 1) * 4,
        currentPage * 4
    )

    useEffect(() => {
        if (!slug) return;

        const fetchPost = async () => {
            const data = await getPostBySlug(slug);
            setPost(data.post);
            setRelated(data.related);
        };

        fetchPost();
    }, [slug]);

    useEffect(() => {
        if (!post) return
        
        getCommentOfPost(post?._id)
        document.title = `${post?.title}`
    }, [post?._id])

    const [openLoginDialog, setOpenLoginDialog] = useState(false)

    const handleLikePost = async () => {
        if (!accessToken) {
            setOpenLoginDialog(true)
            return
        }

        const data: Post = await likePost(post?._id)
        if (data) {
            setPost(data)
        }
    }

    const handleDislikePost = async () => {
        if (!accessToken) {
            setOpenLoginDialog(true)
            return
        }

        const data: Post = await dislikePost(post?._id)
        if (data) {
            setPost(data)
        }
    }

    const isLiked = !!user?._id && !!post?.likeBy?.some(
        (id: any) => String(id) === String(user._id)
    )
    const isDisliked = !!user?._id && !!post?.dislikeBy?.some(
        (id: any) => String(id) === String(user._id)
    )
    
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
                        <BreadcrumbLink href="/blog">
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
                <div className="grid gap-8 lg:grid-cols-10">
                    <div className="min-w-0 space-y-4 lg:col-span-7">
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

                            {/* view and like, dislike */}
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                <span className="flex items-center gap-1.5 px-2" title={`Lượt xem ${post?.viewCount}`}>
                                    <Eye className="size-4" />
                                    {post?.viewCount ?? 0}
                                </span>

                                <Button
                                    variant="ghost"
                                    size="sm"
                                    className={`gap-1.5`}
                                    title="Thích bài viết này"
                                    onClick={handleLikePost}
                                >
                                    <ThumbsUp className={cn("size-4", isLiked && "fill-current")}/>
                                    <span>{post?.likeBy?.length ?? 0}</span>
                                </Button>

                                <Button
                                    variant="ghost"
                                    size="sm"
                                    className="gap-1.5"
                                    title="Không thích bài viết này"
                                    onClick={handleDislikePost}
                                >
                                    <ThumbsDown className={cn("size-4", isDisliked && "fill-current")} />
                                    <span>{post?.dislikeBy?.length ?? 0}</span>
                                </Button>
                            </div>
                        </div>
                        <FormatContentPost html={post?.content}/>

                        <div className="flex flex-wrap items-center gap-2 pb-2">
                            <span className="flex items-center gap-1 text-sm font-semibold text-muted-foreground">
                                <Tag className="h-4 w-4" />
                                Tags:
                            </span>

                            <ul className="flex flex-wrap items-center gap-2">
                                {post?.tags.map((tag) => (
                                    <li key={tag}>
                                        <Badge
                                            variant="outline"
                                            className="rounded-full px-3 py-1 text-xs font-medium"
                                        >
                                            <a href={`/blog?tag=${encodeURIComponent(tag)}`}>
                                                #{tag}
                                            </a>
                                        </Badge>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>

                    {/* các bài viết liên quan */}
                    {related.length > 0 && (
                        <aside className="space-y-4 lg:col-span-3">
                            <div className="lg:top-20 space-y-4">
                                <h3 className="text-lg font-bold border-l-4 border-blue-800 pl-3">
                                    Các bài viết liên quan
                                </h3>

                                <div className="flex flex-col gap-4">
                                    {related.map((item) => (
                                        <PostRelated key={item._id} post={item} />
                                    ))}
                                </div>
                            </div>
                        </aside>
                    )}
                </div>

                <div className="space-y-4">
                    <h2 className="text-lg font-bold">Bình luận</h2>

                    {/* Form nhập bình luận */}
                    {user ? (
                        <div className="flex gap-3">

                            <div className="flex-1 space-y-2">
                                <Textarea
                                    value={content}
                                    onChange={(e) => setContent(e.target.value)}
                                    placeholder="Viết bình luận của bạn..."
                                    rows={3}
                                    maxLength={1000}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter' && !e.shiftKey) {
                                            e.preventDefault()
                                            if (!content.trim()) return
                                            createComment(content, post?._id)
                                            setContent('')
                                        }
                                    }}
                                />
                                <div className="flex items-center justify-between">
                                    <span className="text-xs text-muted-foreground">{content.length}/1000</span>
                                    <Button
                                        size="sm"
                                        variant={'ghost'}
                                        className={'bg-blue-800 text-white'}
                                        title="Gửi bình luận"
                                        onClick={() => {
                                            createComment(content, post?._id)
                                            setContent('')
                                        }}
                                    >
                                        Gửi bình luận
                                    </Button>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <a href="/login" className="block text-sm text-muted-foreground text-center border p-3">Đăng nhập để bình luận.</a>
                    )}

                    {/* Danh sách bình luận */}
                    <ul ref={listRef} className="space-y-4">
                        {paginatedComment.map((comment) => {
                            const isOwner = String(comment.commentBy?._id) === String(user?._id)

                            return (
                                <li key={comment._id} className="flex items-center">
                                    <Avatar className="h-10 w-10 shrink-0">
                                        <AvatarImage
                                            src={comment.commentBy?.avatar?.url ?? undefined}
                                            alt={comment.commentBy?.fullName}
                                        />
                                        <AvatarFallback className="bg-blue-600 font-semibold text-white">
                                            {comment.commentBy?.fullName?.charAt(0).toUpperCase()}
                                        </AvatarFallback>
                                    </Avatar>

                                    <div className="flex-1 space-y-1 rounded-lg bg-muted/50 px-4 py-3">
                                        <div className="flex flex-wrap items-center items-baseline gap-x-2">
                                            <span className="font-semibold">{comment.commentBy?.fullName}</span>
                                            <span className="text-xs text-muted-foreground">
                                                {new Date(comment.createdAt).toLocaleString("vi-VN", {
                                                    hour: "2-digit",
                                                    minute: "2-digit",
                                                    day: "2-digit",
                                                    month: "2-digit",
                                                    year: "numeric",
                                                })}
                                            </span>
                                            {isOwner && user?.role !== 'admin' && (
                                                <Button
                                                    variant="ghost"
                                                    size="icon-sm"
                                                    title="Xóa bình luận"
                                                    className="text-muted-foreground hover:text-destructive"
                                                    onClick={() => deleteCommentForMe(comment._id)}
                                                >
                                                    <Trash2 className="size-4" />
                                                </Button>
                                            )}
                                            {
                                                user?.role === 'admin' &&
                                                <Button
                                                    variant="ghost"
                                                    size="icon-sm"
                                                    title="Xóa bình luận"
                                                    className="text-muted-foreground hover:text-destructive"
                                                    onClick={() => deleteComment(comment._id)}
                                                >
                                                    <Trash2 className="size-4" />
                                                </Button>
                                            }
                                        </div>

                                        <p className="whitespace-pre-wrap break-words text-sm text-muted-foreground font-medium">{comment.content}</p>
                                    </div>
                                </li>
                            )
                        })}
                    </ul>
                </div>
                
                {totalPages > 1 && (
                        <div className="mt-4 flex items-center justify-center gap-1.5">
                            <Button
                                variant="outline"
                                size="icon"
                                className="h-9 w-9 border-blue-900"
                                disabled={currentPage === 1}
                                onClick={() => handleChangePage(currentPage - 1)}
                            >
                                <ChevronLeft className="h-4 w-4" />
                            </Button>

                            {getPageNumbers(currentPage, totalPages).map((p, idx) =>
                                p === 'ellipsis' ? (
                                    <span
                                        key={`ellipsis-${idx}`}
                                        className="flex h-9 w-9 items-center justify-center text-muted-foreground"
                                    >
                                        ...
                                    </span>
                                ) : (
                                    <Button
                                        key={p}
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => handleChangePage(p)}
                                        className={cn(
                                            'h-9 w-9',
                                            p === currentPage
                                                ? 'bg-blue-900 text-white hover:text-white'
                                                : 'text-gray-700 hover:border-blue-900 hover:text-blue-900'
                                        )}
                                    >
                                        {p}
                                    </Button>
                                )
                            )}

                            <Button
                                variant="outline"
                                size="icon"
                                className="h-9 w-9 border-blue-900"
                                disabled={currentPage === totalPages}
                                onClick={() => handleChangePage(currentPage + 1)}
                            >
                                <ChevronRight className="h-4 w-4" />
                            </Button>
                        </div>
                    )}
            </div>

            { openLoginDialog && <LoginRequiredDialog open={openLoginDialog} onOpenChange={setOpenLoginDialog}/> }
        </section>
    )
}

export default PostDetail