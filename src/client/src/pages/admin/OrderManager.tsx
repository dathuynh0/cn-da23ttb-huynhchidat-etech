import EditOrder from "@/components/admin/EditOrder"
import PaginationAdmin from "@/components/admin/PaginationAdmin"
import { Badge } from "@/components/ui/badge"
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb"
import { Button } from "@/components/ui/button"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { useOrderStore } from "@/stores/useOrderStore"
import type { Order } from "@/types/other"
import { Eye, Trash2 } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { useSearchParams } from "react-router-dom"

const PAYMENT_BADGE = {
    cod: { label: 'Thanh toán khi nhận hàng', className: 'bg-orange-100 text-orange-900' },
    vnpay: { label: 'Thanh toán qua VNPay', className: 'bg-teal-100 text-teal-900' },
    qrcode: { label: 'Chuyển khoản ngân hàng', className: 'bg-blue-100 text-blue-900' },
}

const OrderManager = () => {
    const orders = useOrderStore(s => s.orders)
    const { total, getOrderByAdmin } = useOrderStore()
    const [searchParams, setSearchParams] = useSearchParams()
    const page = Number(searchParams.get('page')) || 1
    const search = searchParams.get('search') || ''
    const status = searchParams.get('status') || 'all'

    const [edit, setEdit] = useState<Order | null>(null)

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
        }, 400)

        return () => clearTimeout(timer)
    }, [keyword])

    const handleStatusChange = (value: string) => {
        setSearchParams((prev) => {
            const next = new URLSearchParams(prev)
            if (value === 'all') next.delete('status')
            else next.set('status', value)
            next.set('page', '1')
            return next
        })
    }

    useEffect(() => {
        getOrderByAdmin(page, search, status)
    }, [page, search, status])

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

            <div className="flex items-center justify-between">
                <h1 className="text-lg font-bold">Quản lý đơn hàng</h1>

                <NativeSelect
                    value={status}
                    onChange={(e) => handleStatusChange(e.target.value)}
                    className="sm:w-48"
                >
                    <NativeSelectOption value="all">Tất cả trạng thái</NativeSelectOption>
                    <NativeSelectOption value="pending">Chờ xác nhận</NativeSelectOption>
                    <NativeSelectOption value="confirmed">Đã xác nhận</NativeSelectOption>
                    <NativeSelectOption value="shipping">Đang giao</NativeSelectOption>
                    <NativeSelectOption value="delivered">Đã giao</NativeSelectOption>
                    <NativeSelectOption value="canceled">Đã hủy</NativeSelectOption>
                </NativeSelect>
            </div>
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
                                                    : o.status === 'shipping' ? <Badge variant={'ghost'} className="bg-purple-100 text-purple-900">Đang giao</Badge>
                                                    : o.status === 'delivered' ? <Badge variant={'ghost'} className="bg-green-100 text-green-900">Hoàn thành</Badge>
                                                    : <Badge variant={'ghost'} className="bg-red-100 text-red-900">Đã hủy</Badge>
                                                }
                                            </TableCell>
                                            <TableCell>
                                                <Badge variant="ghost" className={PAYMENT_BADGE[o.paymentMethod]?.className}>
                                                    {PAYMENT_BADGE[o.paymentMethod]?.label}
                                                </Badge>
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
            { total > 1 && <PaginationAdmin currentPage={page} totalPage={total}/> }
        </section>
    )
}

export default OrderManager