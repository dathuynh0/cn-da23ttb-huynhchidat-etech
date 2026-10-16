import { Badge } from "@/components/ui/badge"
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"
import { useCategoryStore } from "@/stores/useCategoryStore"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Edit, Eye, Plus, Trash, Trash2 } from "lucide-react"
import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import ManagerChildCategory from "@/components/admin/ManagerChildCategory"
import type { Category } from "@/types/other"
import EditCategory from "@/components/admin/EditCategory"
import { useSearchParams } from 'react-router-dom'
import PaginationAdmin from "@/components/admin/PaginationAdmin"

const CategoryManager = () => {
    const navigate = useNavigate()
    const { categoriesAdmin, categoryLoading, getCategories, deleteCategory, total } = useCategoryStore()
    const [searchParams, setSearchParams] = useSearchParams()
    const page = parseInt(searchParams.get('page')) || 1

    const [child, setChild] = useState<Category[] | null>(null)
    const [edit, setEdit] = useState<Category | null>(null)

    useEffect(() => {
        getCategories(page)
    }, [page])

    const handlePageChange = (pageNumber: string) => {
        setSearchParams((prev: any) => {
            prev.set('page', pageNumber)
            return prev
        });
        
        // Tùy chọn: Cuộn mượt lên đầu trang khi chuyển trang
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    if (categoryLoading) {
        return (
            <div className="min-h-[90%] z-20 flex items-center justify-center">
                <Spinner />  <span> Đang xử lý...</span>
            </div>
        )
    }

    return (
        <section className="p-4 space-y-3">
            {/* breadcrumb */}
            <Breadcrumb>
                <BreadcrumbList>
                    <BreadcrumbItem>
                        <BreadcrumbLink href="/admin">Quản trị</BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                        <BreadcrumbPage>Quản lý danh mục</BreadcrumbPage>
                    </BreadcrumbItem>
                </BreadcrumbList>
            </Breadcrumb>
             
            <div className="flex items-center justify-between">
                <h1 className="text-lg font-bold">Quản lý danh mục</h1>

                <div className="flex items-center gap-2">
                    <Input placeholder="Tìm kiếm danh mục..." className="min-w-xs"/>
                    <Button
                        variant='ghost'
                        className='bg-blue-900 text-white'
                        onClick={() => navigate('/admin/categories/create')}
                    >
                        <Plus />
                        Tạo danh mục mới
                    </Button>
                </div>
            </div>

            {/* table */}
            <table className="w-full text-sm border-2">
                <thead>
                    <tr className="border-b border-slate-200 bg-gray-200 text-left font-semibold tracking-wider text-slate-700">
                        <th className="px-5 py-3">Tên danh mục</th>
                        <th className="px-5 py-3 text-center">Số danh mục con</th>
                        <th className="px-5 py-3 text-center">Tổng sản phẩm</th>
                        <th className="px-5 py-3">Trạng thái</th>
                        <th className="px-5 py-3">Danh mục con</th>
                        <th className="px-5 py-3 text-right">Thao tác</th>
                    </tr>
                </thead>

                <tbody>
                    {categoriesAdmin?.length ? (
                        categoriesAdmin.map((c) => {
                            const total = Number(c.productCount) + Number(c.totalProductCount)

                            return (
                            <tr
                                key={c._id}
                                className="border transition-colors hover:bg-slate-100"
                            >
                                <td className="px-5 py-3">
                                    <span className="font-medium text-slate-900">{c.name}</span>
                                </td>

                                <td className="px-5 py-3 text-center">
                                    <span className="inline-flex min-w-8 justify-center rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                                        {c.children.length}
                                    </span>
                                </td>

                                <td className="px-5 py-3 text-center font-semibold text-slate-700">
                                    {total}
                                </td>

                                <td className="px-5 py-3">
                                    { 
                                        c.status === 'active' ? 
                                        <Badge variant={'ghost'} className="bg-green-200 text-green-900">Đang hoạt động</Badge> : 
                                        <Badge variant={'ghost'} className="bg-red-200 text-red-900">Đang ẩn</Badge> 
                                    }
                                </td>

                                <td className="px-5 py-3">
                                    <Button
                                        onClick={() => setChild(c.children)}
                                        variant="ghost"
                                        size="sm"
                                        className="gap-1.5 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 hover:text-blue-800"
                                    >
                                        <Eye className="h-4 w-4" />
                                        Xem 
                                    </Button>
                                </td>

                                <td className="px-5 py-3">
                                    <div className="flex items-center justify-end gap-1.5">
                                        <Button
                                            variant="outline"
                                            size="icon"
                                            title="Chỉnh sửa"
                                            className="h-8 w-8 rounded-lg text-slate-500 hover:bg-amber-100 hover:text-amber-600"
                                            onClick={() => setEdit(c)}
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
                                                        <DialogTitle className={`text-center`}>Bạn có muốn xóa danh mục {c.name}</DialogTitle>
                                                        <DialogDescription className={`text-center`}>
                                                            Nếu xóa danh mục sẽ không thể khôi phục.
                                                        </DialogDescription>
                                                    </DialogHeader>
                                                    <DialogFooter>
                                                        <DialogClose render={<Button variant="outline">Hủy bỏ</Button>} />
                                                        <Button 
                                                            variant={`ghost`} 
                                                            className={`text-white bg-blue-900`} 
                                                            type="submit"
                                                            onClick={() => deleteCategory(c._id)}
                                                        >
                                                            Xóa
                                                        </Button>
                                                    </DialogFooter>
                                                </DialogContent>
                                            </Dialog>
                                        </Button>
                                    </div>
                                </td>
                            </tr>
                            )
                        })
                    ) : (
                        <tr>
                            <td colSpan={6} className="px-5 py-12 text-center text-slate-400">
                                Chưa có danh mục nào
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
            { child && <ManagerChildCategory child={child} onClose={() => setChild(null)} /> }
            { edit && <EditCategory current={edit} onClose={() => setEdit(null)} /> }
            { total > 2 && <PaginationAdmin onChange={handlePageChange} currentPage={page} totalPage={total}/> }
        </section>
    )
}

export default CategoryManager