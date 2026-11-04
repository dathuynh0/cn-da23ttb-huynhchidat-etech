import EditVoucher from "@/components/admin/EditVoucher"
import PaginationAdmin from "@/components/admin/PaginationAdmin"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog"
import { Badge } from "@/components/ui/badge"
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { useVoucherStore } from "@/stores/useVoucherStore"
import type { Voucher } from "@/types/other"
import { Pagination } from "ckeditor5-premium-features"
import { Eye, Plus, Trash2, X } from "lucide-react"
import { useEffect, useState } from "react"
import { useNavigate, useSearchParams } from "react-router-dom"

const VoucherManager = () => {
    const { vouchers, total, getAllVoucher, deleteVoucher } = useVoucherStore()
    const [searchParams, setSearchParams] = useSearchParams()
    const page = parseInt(searchParams.get('page')) || 1
    const navigate = useNavigate()
    const [voucher, setVoucher] = useState<Voucher | null>(null)
 
    const handleChangePage = (newPage: number) => {
        setSearchParams((pre) => {
            pre.set('page', newPage)
            return pre
        })

        window.scrollTo({ top: 0, behavior: 'smooth' })
    }

    useEffect(() => {
        getAllVoucher(page)
    }, [page])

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
                    <BreadcrumbPage>
                        Quản lý vouchers
                    </BreadcrumbPage>
                </BreadcrumbList>
            </Breadcrumb>

            <div className="flex items-center justify-between">
                <h1 className="text-lg font-bold">
                    Quản lý vouchers
                </h1>
                <div className="flex items-center gap-4">
                    <Input className="min-w-xs" placeholder="Nhập tên voucher...."/>
                    <Button
                        variant='ghost'
                        className={'text-white bg-blue-900'}
                        onClick={() => navigate('/admin/vouchers/create')}
                    >
                        <Plus/> Thêm voucher mới
                    </Button>
                </div>
            </div>

            <div className="border rounded-lg">
                <Table>
                    <TableHeader>
                        <TableRow className="bg-gray-100">
                            <TableHead>Mã voucher</TableHead>
                            <TableHead>Tên</TableHead>
                            <TableHead>Đơn tối thiểu</TableHead>
                            <TableHead>Trạng thái</TableHead>
                            <TableHead>Ngày bắt đầu</TableHead>
                            <TableHead>Thời hạn</TableHead>
                            <TableHead>Còn</TableHead>
                            <TableHead>Thao tác</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {
                            vouchers.map(v => {
                                const expiresAt = new Date(v.endDate) - Date.now()
                                const oneDay = 24 * 60 * 60 * 1000
                                const numberDate = Math.ceil(expiresAt / oneDay)
                                return (
                                    <TableRow key={v._id}>
                                        <TableCell>{v.code}</TableCell>
                                        <TableCell>{v.name}</TableCell>
                                        <TableCell>{Number(v.minOrderValue).toLocaleString('vi-VN')}đ</TableCell>
                                        <TableCell>
                                            {
                                                v.status === 'active' ?
                                                <Badge variant='ghost' className="bg-blue-100 text-blue-900">Đang áp dụng</Badge>:
                                                <Badge variant='ghost' className="bg-gray-100 text-gray-900">Đang ẩn</Badge>
                                            }
                                        </TableCell>
                                        <TableCell>{new Date(v.startDate).toLocaleString('vi-VN', { hour: '2-digit', day: '2-digit', month: '2-digit', year: 'numeric' })}</TableCell>
                                        <TableCell>
                                            {
                                                expiresAt <= 0 ? 
                                                <Badge variant={"destructive"}>Hết hạn</Badge> :
                                                <Badge variant={'ghost'}>Còn {numberDate} ngày</Badge>
                                            }
                                        </TableCell>
                                        <TableCell>{v.totalQuantity}</TableCell>
                                        <TableCell className="flex items-center gap-2">
                                            <Button
                                                onClick={() => setVoucher(v)}
                                                size={'icon-sm'}
                                                title="Xem chi tiết"
                                                variant={'ghost'}
                                                className={'bg-blue-100 text-blue-900'}
                                            >
                                                <Eye/>
                                            </Button>
                                            <AlertDialog>
                                                <AlertDialogTrigger render={<Button size={'icon-sm'} title="Xóa bài viết" variant="destructive"><Trash2/> </Button>} />
                                                    <AlertDialogContent>
                                                        <AlertDialogHeader>
                                                            <AlertDialogTitle className={'text-center'}>Bạn có chắn chắn xóa voucher {v.name}</AlertDialogTitle>
                                                            <AlertDialogDescription className={'text-center'}>
                                                                Nếu xóa voucher sẽ không thể nào được khôi phục. Bạn chắc chắn?
                                                            </AlertDialogDescription>
                                                        </AlertDialogHeader>
                                                        <AlertDialogFooter>
                                                            <AlertDialogCancel><X/> Hủy</AlertDialogCancel>
                                                            <AlertDialogAction 
                                                                title="Xóa"
                                                                onClick={() => {
                                                                    deleteVoucher(v._id)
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
                        }
                    </TableBody>
                </Table>
            </div>

            { voucher && <EditVoucher voucher={voucher} onClose={() => setVoucher(null)}/> }
            {  total > 1 && <PaginationAdmin currentPage={page} totalPage={total} onChange={handleChangePage}/>}
        </section>
    )
}

export default VoucherManager