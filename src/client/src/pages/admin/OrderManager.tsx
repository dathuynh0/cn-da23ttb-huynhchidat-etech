import EditOrder from "@/components/admin/EditOrder"
import PaginationAdmin from "@/components/admin/PaginationAdmin"
import { Badge } from "@/components/ui/badge"
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { useOrderStore } from "@/stores/useOrderStore"
import type { Order } from "@/types/other"
import { Eye, Trash2 } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { useSearchParams } from "react-router-dom"
import { useReactToPrint } from "react-to-print"

const OrderManager = () => {
    const orders = useOrderStore(s => s.orders)
    const { total, getOrderByAdmin } = useOrderStore()
    const [searchParams, setSearchParams] = useSearchParams()
    const page = parseInt(searchParams.get('page')) || 1

    const [edit, setEdit] = useState<Order | null>(null)
   

    useEffect(() => {
        getOrderByAdmin(page)
    }, [page])

    const handleChangePage = (newPage: number) => {
        setSearchParams(prev => {
            prev.set('page', newPage)
            return prev
        })

        window.scrollTo({ top: 0, behavior: 'smooth' });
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
                    <BreadcrumbSeparator/>
                    <BreadcrumbItem>
                        <BreadcrumbPage>
                            Quản lý đơn hàng
                        </BreadcrumbPage>
                    </BreadcrumbItem>
                </BreadcrumbList>
            </Breadcrumb>

            <h1 className="text-lg font-bold">Quản lý đơn hàng</h1>
            <div className="overflow-y-auto border rounded-lg">
                <Table>
                    <TableHeader>
                        <TableRow className="bg-gray-100">
                            <TableHead>
                                Mã đơn hàng
                            </TableHead>
                            <TableHead>
                                Khách hàng
                            </TableHead>
                            <TableHead>
                                Tổng tiền
                            </TableHead>
                            <TableHead>
                                Trạng thái
                            </TableHead>
                            <TableHead>
                                Hình thức thanh toán
                            </TableHead>
                            <TableHead>
                                Hành động
                            </TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {
                            orders.length > 0 ? (
                                orders.map(o => {
                                    return (
                                        <TableRow
                                            key={o._id}
                                        >
                                            <TableCell>
                                                {o.orderCode}
                                            </TableCell>
                                            <TableCell>
                                                {o.shippingAddress.fullName}
                                            </TableCell>
                                            <TableCell>
                                                {Number(o.totalPrice).toLocaleString('vi-VN')} đ
                                            </TableCell>
                                            <TableCell>
                                                {
                                                    o.status === 'pending' ? <Badge variant={'ghost'} className="bg-amber-100 text-amber-900">Đang chờ</Badge>
                                                    : o.status === 'confirmed' ? <Badge variant={'ghost'} className="bg-blue-100 text-blue-900">Đã xác nhận</Badge> 
                                                    : o.status === 'processing' ? <Badge variant={'ghost'} className="bg-purple-100 text-purple-900">Đang giao</Badge>
                                                    : o.status === 'delivered' ? <Badge variant={'ghost'} className="bg-green-100 text-green-900">Đã giao</Badge>
                                                    : <Badge variant={'ghost'} className="bg-red-100 text-red-900">Đã hủy</Badge>
                                                }
                                            </TableCell>
                                            <TableCell>
                                                {
                                                    o.paymentMethod === 'cod' ? <Badge variant={'ghost'} className="bg-orange-100 text-orange-900">Thanh toán khi nhận hàng</Badge>
                                                    : <Badge variant={'ghost'} className="bg-teal-100 text-teal-900">Thanh toán quan VNPay</Badge>
                                                }
                                            </TableCell>
                                            <TableCell>
                                                <Button
                                                    title="Xem chi tiết đơn hàng"
                                                    variant='ghost'
                                                    size={'icon-lg'}
                                                    className='text-blue-800 bg-blue-100'
                                                    onClick={() => setEdit(o)}
                                                >
                                                    <Eye className="size-4"/>
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    )
                                })
                            ) :
                            (
                                <TableRow>
                                    <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                                        Chưa có đơn hàng nào
                                    </TableCell>
                                </TableRow>
                            )
                        }
                    </TableBody>
                </Table>
            </div>
            
            { edit && <EditOrder order={edit} onClose={() => setEdit(null)}/> }
            { total > 1 && <PaginationAdmin currentPage={page} totalPage={total} onChange={handleChangePage}/> }
        </section>
    )
}

export default OrderManager