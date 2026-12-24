import PaginationAdmin from "@/components/admin/PaginationAdmin"
import { Badge } from "@/components/ui/badge"
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb"
import { Button } from "@/components/ui/button"
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { useProductStore } from "@/stores/useProductStore"
import { Edit, Plus, Star, Trash, Trash2 } from "lucide-react"
import { useEffect, useState } from "react"
import { useNavigate, useSearchParams } from "react-router-dom"

const ProductManager = () => {
    const navigate = useNavigate()
    const products = useProductStore.getState().products
    const { productLoading, getAllProduct, total, deleteProduct } = useProductStore()

    const [searchParams, setSearchParams] = useSearchParams()
    const page = parseInt(searchParams.get('page')) || 1
    const search = searchParams.get('search') || ''

    // Ô input có state riêng để gõ mượt
    const [keyword, setKeyword] = useState(search)

    useEffect(() => {
        const timer = setTimeout(() => {
            if (keyword === search) return
            setSearchParams((prev) => {
                const next = new URLSearchParams(prev)
                if (keyword) next.set('search', keyword)
                else next.delete('search')
                next.set('page', '1')
                return next
            })
        }, 1000)

        return () => clearTimeout(timer)
    }, [keyword])

    useEffect(() => {
        getAllProduct(page, search)
    }, [page, search])

    if (productLoading) {
        return (
            <div className="min-h-[90%] z-20 flex items-center justify-center">
                <Spinner /> Đang tải dữ liệu...
            </div>
        )
    }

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
                            Quản lý sản phẩm
                        </BreadcrumbPage>
                    </BreadcrumbItem>
                </BreadcrumbList>
            </Breadcrumb>

            <div className="flex items-center justify-between">
                <h1 className="text-lg font-bold">Quản lý sản phẩm</h1>

                <div className="flex items-center gap-2">
                    <Input placeholder="Tìm kiếm sản phẩm..." className="min-w-xs" value={keyword} onChange={(e) => setKeyword(e.target.value)}/>
                    <Button
                        variant='ghost'
                        className='bg-blue-900 text-white'
                        onClick={() => navigate('/admin/products/create')}
                    >
                        <Plus />
                        Thêm sản phẩm mới
                    </Button>
                </div>
            </div>

            <div className="overflow-y-auto border rounded-lg">
                <Table>
                    <TableHeader>
                        <TableRow className="bg-gray-100">
                            <TableHead>Sản phẩm</TableHead>
                            <TableHead>Tên sản phẩm</TableHead>
                            <TableHead>Đã bán</TableHead>
                            <TableHead>Trung bình đánh giá</TableHead>
                            <TableHead>Số phiên bản</TableHead>
                            <TableHead>Thao tác</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {
                            products.length !== 0 ? (
                                products.map(p => {
                                    return (
                                        <TableRow
                                            key={p._id}
                                        >
                                            {/* Ảnh */}
                                            <TableCell>
                                                <img
                                                    src={p.image?.url}
                                                    alt={p.name}
                                                    className="h-16 w-16 rounded-lg border border-slate-200 object-cover"
                                                />
                                            </TableCell>

                                            {/* Tên sản phẩm */}
                                            <TableCell>
                                                <span className="line-clamp-2">{p.name}</span>
                                            </TableCell>

                                            {/* Đã bán */}
                                            <TableCell>
                                                {Number(p.soldCount ?? 0).toLocaleString("vi-VN")}
                                            </TableCell>

                                            {/* Đánh giá */}
                                            <TableCell>
                                                <div className="flex items-center gap-1.5">
                                                    <Star className="h-4 w-4 fill-amber-400 text-amber-500" />
                                                    <span className="font-medium text-slate-800">
                                                        {Number(p.ratingAvg ?? 0).toFixed(1)}
                                                    </span>
                                                </div>
                                            </TableCell>

                                            <TableCell>
                                                {
                                                    p.variants.length
                                                }
                                            </TableCell>

                                            <TableCell className="space-x-2">
                                                <Button
                                                    onClick={() => navigate(`${p._id}/edit`)}
                                                    title="Chỉnh sửa"
                                                    variant='ghost'
                                                    className="h-8 w-8 rounded-lg bg-amber-100 text-amber-500 hover:text-amber-600"
                                                >
                                                    <Edit className="h-4 w-4"/>
                                                </Button>
                                                <Button
                                                    variant='destructive'
                                                    title='Xóa'
                                                    className='h-8 w-8'
                                                >
                                                    <Dialog>
                                                        <DialogTrigger><Trash2  className="w-4 h-4"/></DialogTrigger>
                                                        <DialogContent>
                                                            <DialogHeader>
                                                                <DialogTitle className={`text-center`}>Bạn có muốn xóa sản phẩm {p.name}</DialogTitle>
                                                                <DialogDescription className={`text-center`}>
                                                                    Nếu xóa sản phẩm sẽ không thể khôi phục.
                                                                </DialogDescription>
                                                            </DialogHeader>
                                                            <DialogFooter>
                                                                <DialogClose render={<Button variant="outline">Hủy bỏ</Button>} />
                                                                <Button 
                                                                    variant={`ghost`} 
                                                                    className={`text-white bg-blue-900`} 
                                                                    type="submit"
                                                                    onClick={() => deleteProduct(p._id)}
                                                                >
                                                                    Xóa
                                                                </Button>
                                                            </DialogFooter>
                                                        </DialogContent>
                                                    </Dialog>
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    )
                                })
                            ) : (
                                <tr>
                                    <td colSpan={6} className="px-5 py-12 text-center text-slate-400">
                                        Chưa có sản phẩm nào
                                    </td>
                                </tr>
                            )
                        }
                    </TableBody>
                </Table>
            </div>

            { total > 1 && <PaginationAdmin currentPage={page} totalPage={total}/> }
        </section>
    )
}

export default ProductManager