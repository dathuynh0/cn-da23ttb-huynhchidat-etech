import EditBrand from "@/components/admin/EditBrand"
import PaginationAdmin from "@/components/admin/PaginationAdmin"
import { Badge } from "@/components/ui/badge"
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb"
import { Button } from "@/components/ui/button"
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { useBrandStore } from "@/stores/useBrandStore"
import type { Brand } from "@/types/other"
import { Edit, Eye, Plus, Trash2 } from "lucide-react"
import { useEffect, useState } from "react"
import { useNavigate, useSearchParams } from "react-router-dom"

const BrandManager = () => {
    const brands = useBrandStore.getState().brands
    const { getBrand, total, deleteBrand, brandLoading } = useBrandStore()
    const navigate = useNavigate()
    const [searchParams, setSearchParams] = useSearchParams()
    const page = parseInt(searchParams.get('page')) || 1

    const [edit, setEdit] = useState<Brand | null>(null)

    useEffect(() => {
        getBrand(page)
    }, [])

    const handlePageChange = (pageNumber: string) => {
        setSearchParams((prev: any) => {
            prev.set('page', pageNumber)
            return prev
        });
        
        // Tùy chọn: Cuộn mượt lên đầu trang khi chuyển trang
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    if (brandLoading) {
        return (
            <div className="min-h-[90%] z-20 flex items-center justify-center">
                <Spinner /> Đang tải dữ liệu
            </div>
        )
    }
    
    return (
        <section className="p-4 space-y-3">
            <Breadcrumb>
                <BreadcrumbList>
                    <BreadcrumbItem>
                        <BreadcrumbLink href="/admin">
                            Quản trị
                        </BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                        <BreadcrumbPage>
                            Quản lý thương hiệu
                        </BreadcrumbPage>
                    </BreadcrumbItem>
                </BreadcrumbList>
            </Breadcrumb>

            <div className="flex items-center justify-between">
                <h1 className="text-lg font-bold">Quản lý danh mục</h1>

                <div className="flex items-center gap-2">
                    <Input placeholder="Tìm kiếm thương hiệu..." className="min-w-xs"/>
                    <Button
                        variant='ghost'
                        className='bg-blue-900 text-white'
                        onClick={() => navigate('/admin/brands/create')}
                    >
                        <Plus />
                        Thêm thương hiệu
                    </Button>
                </div>
            </div>

            <div className="overflow-y-auto border rounded-lg">
                <Table>
                    <TableHeader>
                        <TableRow className="bg-gray-100">
                            <TableHead>Hình ảnh</TableHead>
                            <TableHead>Tên thương hiệu</TableHead>
                            <TableHead>Trạng thái</TableHead>
                            <TableHead>Đường dẫn</TableHead>
                            <TableHead>Thao tác</TableHead>
                        </TableRow>
                    </TableHeader>

                    <TableBody>
                        {brands?.length ? (
                            brands.map((b) => {
                                return (
                                <TableRow
                                    key={b._id}
                                >
                                    <TableCell>
                                        <img 
                                            src={b.logo.url} 
                                            alt={b.name} 
                                            className="h-14 w-14 object-contain rounded-lg"
                                        />
                                    </TableCell>

                                    <TableCell className="font-medium">
                                        {b.name}
                                    </TableCell>
                                    <TableCell>
                                        { 
                                            b.status === 'active' ? 
                                            <Badge variant={'ghost'} className="bg-green-200 text-green-900">Đang hoạt động</Badge> : 
                                            <Badge variant={'ghost'} className="bg-red-200 text-red-900">Đang ẩn</Badge> 
                                        }
                                    </TableCell>

                                    <TableCell>
                                        /{b.slug}
                                    </TableCell>

                                    <TableCell>
                                        <div className="flex items-center justify-end gap-1.5">
                                            <Button
                                                variant="outline"
                                                size="icon"
                                                title="Chỉnh sửa"
                                                className="h-8 w-8 rounded-lg text-slate-500 hover:bg-amber-100 hover:text-amber-600"
                                                onClick={() => setEdit(b)}
                                            >
                                                <Edit className="h-4 w-4" />
                                            </Button>
                                            <Button
                                                variant="outline"
                                                size="icon"
                                                title="Xóa"
                                                className="h-8 w-8 rounded-lg text-slate-500 hover:bg-red-100 hover:text-red-600"
                                            >
                                                <Dialog>
                                                    <DialogTrigger><Trash2  className="w-4 h-4"/></DialogTrigger>
                                                    <DialogContent>
                                                        <DialogHeader>
                                                            <DialogTitle className={`text-center`}>Bạn có muốn xóa thương hiệu {b.name}</DialogTitle>
                                                            <DialogDescription className={`text-center`}>
                                                                Nếu xóa thương hiệu sẽ không thể khôi phục.
                                                            </DialogDescription>
                                                        </DialogHeader>
                                                        <DialogFooter>
                                                            <DialogClose render={<Button variant="outline">Hủy bỏ</Button>} />
                                                            <Button 
                                                                variant={`ghost`} 
                                                                className={`text-white bg-blue-900`} 
                                                                type="submit"
                                                                onClick={() => deleteBrand(b._id)}
                                                            >
                                                                Xóa
                                                            </Button>
                                                        </DialogFooter>
                                                    </DialogContent>
                                                </Dialog>
                                            </Button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                                )
                            })
                        ) : (
                            <TableRow>
                                <TableCell colSpan={6} className="px-5 py-12 text-center text-slate-400">
                                    Chưa có thương hiệu nào
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>

            { edit && <EditBrand current={edit} onClose={() => setEdit(null)}/> }
            { total > 1 && <PaginationAdmin totalPage={total} currentPage={page} onChange={handlePageChange}/> }
        </section>
    )
}

export default BrandManager