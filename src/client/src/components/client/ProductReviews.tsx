import { useRef, useState } from 'react'
import { Star, ThumbsUp, ThumbsDown, ChevronLeft, ChevronRight, Trash } from 'lucide-react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { cn } from '@/lib/utils'
import type { Product, Review } from '@/types/other'
import { Button } from '../ui/button'
import { useReviewStore } from '@/stores/useReviewStore'
import { useAuthStore } from '@/stores/useAuthStore'
import { Input } from '../ui/input'

interface ProductReviewsProps {
    reviews: Review[],
    product: Product
}

const REVIEWS_PER_PAGE = 4

const StarRating = ({ rating, className }: { rating: number; className?: string }) => (
    <div className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
            <Star
                key={star}
                className={cn(
                    'h-4 w-4',
                    star <= rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300',
                    className
                )}
            />
        ))}
    </div>
)

const formatDate = (date: string) =>
    new Date(date).toLocaleString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    })

export const getPageNumbers = (current: number, totalPages: number): (number | 'ellipsis')[] => {
    if (totalPages <= 5) {
        return Array.from({ length: totalPages }, (_, i) => i + 1)
    }

    const pages: (number | 'ellipsis')[] = [1]
    const start = Math.max(2, current - 1)
    const end = Math.min(totalPages - 1, current + 1)

    if (start > 2) pages.push('ellipsis')
    for (let i = start; i <= end; i++) pages.push(i)
    if (end < totalPages - 1) pages.push('ellipsis')

    pages.push(totalPages)
    return pages
}

export default function ProductReviews({ reviews, product }: ProductReviewsProps) {
    const { likeReview, dislikeReview, createReview, deleteReview, deleteReviewForMe } = useReviewStore()
    const user = useAuthStore(s => s.user)
    const accessToken = useAuthStore(s => s.accessToken)

    const [page, setPage] = useState(1)
    const listRef = useRef<HTMLDivElement>(null)

    const total = reviews.length
    const totalPages = Math.max(1, Math.ceil(total / REVIEWS_PER_PAGE))
    const currentPage = Math.min(page, totalPages)

    const [rating, setRating] = useState(0)
    const [hoverRating, setHoverRating] = useState(0)
    const [content, setContent] = useState('')

    const ratingLabels = ['Rất tệ', 'Tệ', 'Bình thường', 'Tốt', 'Tuyệt vời']
    const displayRating = hoverRating || rating

    const paginatedReviews = reviews.slice(
        (currentPage - 1) * REVIEWS_PER_PAGE,
        currentPage * REVIEWS_PER_PAGE
    )

    const handleChangePage = (newPage: number) => {
        if (newPage < 1 || newPage > totalPages || newPage === currentPage) return
        setPage(newPage)
        listRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }

    const average = total
        ? reviews.reduce((sum, r) => sum + r.rating, 0) / total
        : 0

    const countByStar = [5, 4, 3, 2, 1].map((star) => ({
        star,
        count: reviews.filter((r) => r.rating === star).length,
    }))

    return (
        <div className="my-4 rounded-xl border bg-white p-4 shadow-sm md:p-6">
            <h2 className="mb-4 text-lg font-bold">Đánh giá sản phẩm {product?.name}</h2>

            <div className="flex flex-col gap-6 rounded-xl bg-blue-50 p-4 md:flex-row md:items-center">
                <div className="flex flex-col items-center justify-center md:min-w-[160px]">
                    <span className="text-4xl font-bold">
                        {average.toFixed(1)}
                        <span className="text-lg font-medium text-muted-foreground">/5</span>
                    </span>
                    <StarRating rating={Math.round(average)} className="h-5 w-5" />
                    <span className="mt-1 text-sm text-muted-foreground">{total} đánh giá</span>
                </div>

                <div className="flex-1 space-y-1.5">
                    {countByStar.map(({ star, count }) => (
                        <div key={star} className="flex items-center gap-2 text-sm">
                            <span className="flex w-8 items-center gap-0.5 font-medium">
                                {star}
                                <Star className="h-3.5 w-3.5 fill-yellow-400 text-yellow-400" />
                            </span>
                            <div className="h-2 flex-1 overflow-hidden rounded-full bg-white">
                                <div
                                    className="h-full rounded-full bg-blue-600 transition-all"
                                    style={{ width: total ? `${(count / total) * 100}%` : '0%' }}
                                />
                            </div>
                            <span className="w-6 text-right text-muted-foreground">{count}</span>
                        </div>
                    ))}
                </div>
            </div>

            {
                accessToken && (
                    <div className="my-4 rounded-xl border bg-white p-4 shadow-sm md:p-6">
                    <h3 className="mb-3 text-base font-semibold">Viết đánh giá của bạn</h3>

                    {/* Chọn số sao */}
                    <div className="mb-4 flex items-center gap-3">
                        <div
                            className="flex items-center gap-1"
                            onMouseLeave={() => setHoverRating(0)}
                        >
                            {[1, 2, 3, 4, 5].map((star) => (
                                <Button
                                    variant={'ghost'}
                                    key={star}
                                    type="button"
                                    onClick={() => setRating(star)}
                                    onMouseEnter={() => setHoverRating(star)}
                                    className="rounded-sm p-0.5 transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                                    aria-label={`${star} sao`}
                                >
                                    <Star
                                        className={cn(
                                            'h-10 w-10 transition-colors',
                                            star <= displayRating
                                                ? 'fill-yellow-400 text-yellow-400'
                                                : 'text-gray-300'
                                        )}
                                    />
                                </Button>
                            ))}
                        </div>

                        <span
                            className={cn(
                                'text-sm font-medium',
                                displayRating ? 'text-blue-700' : 'text-muted-foreground'
                            )}
                        >
                            {displayRating ? ratingLabels[displayRating - 1] : 'Chọn số sao'}
                        </span>
                    </div>

                    {/* Nội dung bình luận */}
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                        <Input
                            placeholder="Nhập nội dung đánh giá..."
                            className="h-12 flex-1"
                            value={content}
                            onChange={(e) => setContent(e.target.value)}
                            required
                        />
                        <Button
                            className="h-12 rounded-lg bg-blue-600 px-6 text-white hover:bg-blue-700"
                            variant={'ghost'}
                            title="Bình luận"
                            onClick={() => {
                                createReview(product._id, rating, content)
                                setContent('')
                                setRating(0)
                            }}
                        >
                            Đánh giá
                        </Button>
                    </div>
                </div>
                )
            }

            {/* Danh sách đánh giá */}
            <div ref={listRef} className="scroll-mt-20 divide-y">
                {total === 0 ? (
                    <p className="py-8 text-center text-sm text-muted-foreground">
                        Chưa có đánh giá nào cho sản phẩm này.
                    </p>
                ) : (
                    paginatedReviews.map((review) => (
                        <div key={review._id} className="flex gap-3 py-4">
                            <Avatar className="h-10 w-10 shrink-0">
                                <AvatarImage
                                    src={review.reviewBy.avatar?.url ?? undefined}
                                    alt={review.reviewBy.fullName}
                                />
                                <AvatarFallback className="bg-blue-600 font-semibold text-white">
                                    {review.reviewBy.fullName?.charAt(0).toUpperCase()}
                                </AvatarFallback>
                            </Avatar>

                            <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                                    <span className="font-semibold text-gray-900">
                                        {review.reviewBy.fullName}
                                    </span>
                                    <span className="text-xs text-muted-foreground">
                                        {formatDate(review.createdAt)}
                                    </span>
                                    {
                                        user?.role === 'admin' ? 
                                        <Button
                                            size={'icon-sm'}
                                            variant={'destructive'}
                                            title='Xóa đánh giá'
                                            onClick={() => deleteReview(review?._id)}
                                        >
                                            <Trash/>
                                        </Button>
                                        : user?._id === review.reviewBy._id && 
                                        <Button
                                            size={'icon-sm'}
                                            variant={'destructive'}
                                            title='Xóa đánh giá'
                                            onClick={() => deleteReviewForMe(review?._id)}
                                        >
                                            <Trash/>
                                        </Button>
                                    }
                                </div>

                                <div className="mt-1">
                                    <StarRating rating={review.rating} />
                                </div>

                                <p className="mt-2 break-words text-sm text-gray-700">
                                    {review.content}
                                </p>

                                <div className="mt-3 flex items-center gap-4 text-sm text-muted-foreground">
                                    <Button
                                        className={`flex items-center gap-1.5 px-3 transition-colors ${
                                            review.likeBy.includes(user?._id)
                                                ? 'text-gray-700'
                                                : 'text-muted-foreground'
                                        }`}
                                        variant={'ghost'}
                                        size={'icon-sm'}
                                        onClick={() => {
                                            likeReview(review._id)
                                        }}
                                    >
                                        <ThumbsUp
                                            className={`h-3.5 w-3.5 ${
                                                review.likeBy.includes(user?._id) ? 'fill-gray-700' : ''
                                            }`}
                                        />
                                        {review.likeBy.length}
                                    </Button>
                                    <Button 
                                        className={`flex items-center gap-1.5 ${
                                            review.dislikeBy.includes(user?._id)
                                                ? 'text-gray-700'
                                                : 'text-muted-foreground'
                                        }`}
                                        variant={'ghost'}
                                        size={'icon-sm'}
                                        onClick={() => {
                                            dislikeReview(review._id)
                                        }}
                                    >
                                        <ThumbsDown className={`h-3.5 w-3.5 ${
                                                review.dislikeBy.includes(user?._id) ? 'fill-gray-700' : ''
                                            }`} />
                                        {review.dislikeBy.length}
                                    </Button>
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* Phân trang */}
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
    )
}