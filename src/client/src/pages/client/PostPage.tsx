import ClientPagination from "@/components/client/ClientPagination"
import { PostCard } from "@/components/client/PostHomePage"
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb"
import { usePostStore } from "@/stores/usePostStore"
import { useUserStore } from "@/stores/useUserStore"
import { useEffect, useState } from "react"

const PostPage = () => {
    const posts = usePostStore(s => s.posts)
    const getAllPostUser = usePostStore(s => s.getAllPostUser)
    const total = usePostStore(s => s.total)

    const [page, setPage] = useState(1)

    useEffect(() => {
        getAllPostUser(page)
    }, [page])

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
                    <BreadcrumbPage>
                        Bài viết
                    </BreadcrumbPage>
                </BreadcrumbList>
            </Breadcrumb>
            
            <div className="space-y-6">
                <h1 className="text-xl font-bold">Tin tức công nghệ mới nhất</h1>
                {
                    posts.length === 0 ? (
                        <p className="text-muted-foreground">Chưa có bài viết nào được tạo</p>
                    ) : (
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
                    )
                }
                {total > 1 && <ClientPagination currentPage={page} totalPage={total} onChange={setPage}/>}
            </div>
        </section>
    )
}

export default PostPage