import PaginationAdmin from "@/components/admin/PaginationAdmin"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog"
import { Avatar, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { usePostStore } from "@/stores/usePostStore"
import { Eye, Plus, Trash, Trash2, X } from "lucide-react"
import { useEffect } from "react"
import { useNavigate, useSearchParams } from "react-router-dom"

const PostManager = () => {
    const navigate = useNavigate()
    const { posts, total, getAllPost, deletePost } = usePostStore()

    const [searchParams, setSearchParams] = useSearchParams()
    const page = parseInt(searchParams.get('page')) || 1

    const handleChangePage = (newPage: number) => {
        setSearchParams((prev) => {
            prev.set('page', newPage)
            return prev
        })

        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    useEffect(() => {
        getAllPost(page)
    }, [page])

    console.log(posts)

    return (
        <section className="p-4 space-y-4">
            <Breadcrumb>
                <BreadcrumbList>
                    <BreadcrumbItem>
                        <BreadcrumbLink href="/admin">
                            Quản trị
                        </BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator/>
                    <BreadcrumbItem>
                        <BreadcrumbPage>
                            Quản lý bài viết
                        </BreadcrumbPage>
                    </BreadcrumbItem>
                </BreadcrumbList>
            </Breadcrumb>

            <div className="flex items-center justify-between">
                <h1 className="text-lg font-bold">Quản lý bài viết</h1>
                <Button
                    variant='ghost'
                    className={'bg-blue-900 text-white'}
                    onClick={() => navigate('/admin/posts/create')}
                >
                    <Plus/> Tạo bài viết
                </Button>
            </div>
            <div className="border rounded-lg">
                <Table>
                    <TableHeader>
                        <TableRow className="bg-gray-100">
                            <TableHead>Bài viết</TableHead>
                            <TableHead>Tác giả</TableHead>
                            <TableHead>Tags</TableHead>
                            <TableHead>Công khai</TableHead>
                            <TableHead>Ngày tạo</TableHead>
                            <TableHead>Hành động</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {
                            posts.length > 0 ?
                            (
                                posts.map(p => {
                                    const tags = p.tags
                                    const isActive = p.status === 'active'
                                    return (
                                        <TableRow
                                            key={p._id}
                                        >
                                            <TableCell className="flex gap-2 max-w-xs">
                                                <img className="h-20 w-20 rounded-lg object-cover" src={p.thumbnail.url} alt={p.title} title={p.title} />
                                                <p
                                                    className="h-full text-sm font-semibold text-foreground line-clamp-2 whitespace-normal"
                                                    title={p.title}
                                                >
                                                    {p.title}
                                                </p>
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex items-center gap-2">
                                                    { p.authorId.avatar && 
                                                        <Avatar>
                                                            <AvatarImage src={p.authorId.avatar.url} alt={p.authorId.fullName}/>
                                                        </Avatar> 
                                                    }
                                                    <p className="font-medium">{p.authorId.fullName}</p>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex flex-wrap gap-1.5 max-w-[240px]">
                                                    {tags.map((t) => (
                                                    <Badge
                                                        key={t}
                                                        variant="secondary"
                                                        className="rounded-full px-2.5 py-0.5 text-xs font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 whitespace-nowrap"
                                                    >
                                                        {t}
                                                    </Badge>
                                                    ))}
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <Switch checked={isActive}/>
                                            </TableCell>
                                            <TableCell>
                                                {new Date(p.createdAt).toLocaleString('vi-VN', {
                                                    minute: '2-digit',
                                                    hour: '2-digit',
                                                    day: '2-digit',
                                                    month: '2-digit',
                                                    year: 'numeric'
                                                })}
                                            </TableCell>
                                            <TableCell className="space-x-2">
                                                <Button
                                                    variant={'ghost'}
                                                    className={'bg-blue-100 text-blue-900'}
                                                    title="Xem chi tiết"
                                                    onClick={() => navigate(`/admin/posts/${p._id}/edit`)}
                                                >
                                                    <Eye/>
                                                </Button>
                                                <AlertDialog>
                                                    <AlertDialogTrigger render={<Button title="Xóa bài viết" variant="destructive"><Trash2/> </Button>} />
                                                    <AlertDialogContent>
                                                        <AlertDialogHeader>
                                                            <AlertDialogTitle className={'text-center'}>Bạn có chắn chắn xóa bài viết {p.title}</AlertDialogTitle>
                                                            <AlertDialogDescription className={'text-center'}>
                                                                Nếu xóa bài viết sẽ không thể nào được khôi phục. Bạn chắc chắn?
                                                            </AlertDialogDescription>
                                                        </AlertDialogHeader>
                                                        <AlertDialogFooter>
                                                            <AlertDialogCancel><X/> Hủy</AlertDialogCancel>
                                                            <AlertDialogAction 
                                                                title="Xóa"
                                                                onClick={() => {
                                                                    deletePost(p._id)
                                                                }} 
                                                                variant={'destructive'}
                                                            > 
                                                                <Trash2/> Xóa
                                                            </AlertDialogAction>
                                                        </AlertDialogFooter>
                                                    </AlertDialogContent>
                                                </AlertDialog>
                                            </TableCell>
                                        </TableRow>
                                    )
                                })
                            ) :
                            (
                                <TableRow>
                                    <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                                        Chưa có bài viết nào được tạo
                                    </TableCell>
                                </TableRow>
                            )
                        }
                    </TableBody>
                </Table>
            </div>

            { total > 1 && <PaginationAdmin currentPage={page} totalPage={total} onChange={handleChangePage} /> }
        </section>
    )
}

export default PostManager