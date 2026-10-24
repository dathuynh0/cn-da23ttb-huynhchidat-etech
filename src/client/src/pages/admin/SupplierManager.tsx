import PaginationAdmin from "@/components/admin/PaginationAdmin"
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb"
import { Button } from "@/components/ui/button"
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"
import { useSupplierStore } from "@/stores/useSupplierStore"
import { Edit, Plus, Trash2 } from "lucide-react"
import { useEffect } from "react"
import { useNavigate, useSearchParams } from "react-router-dom"

const SupplierManager = () => {
    const navigate = useNavigate()
    const { getSupplier, supplierLoading } = useSupplierStore() 
    const suppliers = useSupplierStore.getState().suppliers
    const total = useSupplierStore.getState().total

    const [searchParams, setSearchParams] = useSearchParams()
    const page = parseInt(searchParams.get('page')) || 1

    const handleChangePage = (newPage: string) => {
        setSearchParams(prev => {
            prev.set('page', newPage)
            return prev
        })

        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    useEffect(() => {
        getSupplier(page)
    }, [page])

    if (supplierLoading) {
        return (
            <div className="z-20 min-h-[90%] flex items-center justify-center">
                <Spinner /> Đang xử lý...
            </div>
        )
    }

    return (
        <section className="p-4 space-y-3">
            <Breadcrumb>
                <BreadcrumbList>
                    <BreadcrumbItem>
                        <BreadcrumbLink href="/admin">Quản trị</BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbItem>
                        <BreadcrumbSeparator />
                    </BreadcrumbItem>
                    <BreadcrumbItem>
                        <BreadcrumbPage>Quản lý nhà cung cấp</BreadcrumbPage>
                    </BreadcrumbItem>
                </BreadcrumbList>
            </Breadcrumb>

            <div className="flex items-center justify-between">
                <h1 className="text-lg font-bold">Quản lý nhà cung cấp</h1>

                <div className="flex items-center gap-2">
                    <Input placeholder="Tìm kiếm nhà cung cấp..." className="min-w-xs"/>
                    <Button
                        variant='ghost'
                        className='bg-blue-900 text-white'
                        onClick={() => navigate('/admin/suppliers/create')}
                    >
                        <Plus />
                        Tạo nhà cung cấp mới
                    </Button>
                </div>
            </div>

            <table className="w-full text-sm border-2">
                <thead>
                    <tr className="border-b border-slate-200 bg-gray-200 text-left font-semibold tracking-wider text-slate-700">
                        <th className="px-5 py-3">Nhà cung cấp</th>
                        <th className="px-5 py-3">Email</th>
                        <th className="px-5 py-3">Số điện thoại</th>
                        <th className="px-5 py-3">Địa chỉ</th>
                        <th className="px-5 py-3">Thao tác</th>
                    </tr>
                </thead>
                <tbody>
                    {
                        suppliers?.map(s => {
                            return (
                                <tr
                                    className="border transition-colors hover:bg-slate-100"
                                    key={s._id}
                                >
                                    <td className="px-5 py-3">{s.name}</td>
                                    <td className="px-5 py-3">{s.email}</td>
                                    <td className="px-5 py-3">{s.phone}</td>
                                    <td className="px-5 py-3 max-w-96 line-clamp-2">{`${s.address.detail}, ${s.address.ward}, ${s.address.province}`}</td>
                                    <td className="px-5 py-3">
                                        <div className="flex items-center justify-end gap-1.5">
                                            <Button
                                                variant="outline"
                                                size="icon"
                                                title="Chỉnh sửa"
                                                className="h-8 w-8 rounded-lg text-slate-500 hover:bg-amber-100 hover:text-amber-600"
                                                // onClick={() => setEdit(c)}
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
                                                            <DialogTitle className={`text-center`}>Bạn có muốn xóa nhà cung cấp {s.name}</DialogTitle>
                                                            <DialogDescription className={`text-center`}>
                                                                Nếu xóa nhà cung cấp sẽ không thể khôi phục.
                                                            </DialogDescription>
                                                        </DialogHeader>
                                                        <DialogFooter>
                                                            <DialogClose render={<Button variant="outline">Hủy bỏ</Button>} />
                                                            <Button 
                                                                variant={`ghost`} 
                                                                className={`text-white bg-blue-900`} 
                                                                type="submit"
                                                                // onClick={() => deleteCategory(c._id)}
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
                    }
                </tbody>
            </table>

            { total > 1 && <PaginationAdmin currentPage={page} totalPage={total} onChange={handleChangePage}/> }
        </section>
    )
}

export default SupplierManager