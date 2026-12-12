import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { useUserStore } from "@/stores/useUserStore"
import { useEffect } from "react"
import { useParams } from "react-router-dom"
import { OrderStatusBadge } from "./Orders"
import { Button } from "@/components/ui/button"
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

const PAYMENT_METHOD_LABEL: Record<string, string> = {
    cod: 'Thanh toán khi nhận hàng (COD)',
    vnpay: 'VNPay',
    qrcode: 'Chuyển khoản ngân hàng'
}

const PAYMENT_STATUS_CONFIG: Record<string, { label: string; className: string }> = {
    pending: {
        label: 'Chưa thanh toán',
        className:
            'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30',
    },
    paid: {
        label: 'Đã thanh toán',
        className:
            'bg-green-100 text-green-800 border-green-200 dark:bg-green-500/15 dark:text-green-300 dark:border-green-500/30',
    },
    fail: {
        label: 'Thanh toán thất bại',
        className:
            'bg-red-100 text-red-800 border-red-200 dark:bg-red-500/15 dark:text-red-300 dark:border-red-500/30',
    },
    refunded: {
        label: 'Đã hoàn tiền',
        className:
            'bg-slate-100 text-slate-800 border-slate-200 dark:bg-slate-500/15 dark:text-slate-300 dark:border-slate-500/30',
    },
}

const formatVND = (value: number) => `${Number(value).toLocaleString('vi-VN')}đ`

const OrderDetail = () => {
    const { id } = useParams()

    const orders = useUserStore(s => s.orders)
    const getOrderByUser = useUserStore(s => s.getOrderByUser)
    const order = orders.find(o => o?._id === id)

    useEffect(() => {
        getOrderByUser('')
    }, [id])

    useEffect(() => {
        document.title = `Chi tiết đơn hàng ${order?.orderCode}`
    }, [])
    
    const paymentStatus = PAYMENT_STATUS_CONFIG[order?.paymentStatus]
    const shippingFee = Number(order?.shippingFee ?? 0)
    const discount = Math.max(
        0,
        Number(order?.totalPrice ?? 0) + shippingFee - Number(order?.finalPrice ?? 0)
    )

    return (
        <section className="p-6 bg-white shadow-md space-y-4">
            <Breadcrumb>
                <BreadcrumbList>
                    <BreadcrumbItem>
                        <BreadcrumbLink href="/account/orders">
                            Đơn hàng
                        </BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator/>
                    <BreadcrumbPage>
                        Chi tiết đơn hàng
                    </BreadcrumbPage>
                </BreadcrumbList>
            </Breadcrumb>

            <div className="space-y-4">
                <h3 className="font-bold">Tổng quan</h3>
                <Card key={order?._id}>
                    <CardContent className="space-y-3">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4 text-sm">
                                <p className="text-muted-foreground">
                                    Đơn hàng:{' '}
                                    <span className="font-bold text-foreground">
                                        {order?.orderCode}
                                    </span>
                                </p>
                                <p className="text-muted-foreground">
                                    Ngày đặt:{' '}
                                    <span className="font-bold text-foreground">
                                        {new Date(order?.createdAt).toLocaleDateString('vi-VN')}
                                    </span>
                                </p>
                            </div>
                            <OrderStatusBadge status={order?.status} />
                        </div>

                        <ul className="divide-y rounded-lg border">
                            {order?.items.map((item) => (
                                <li key={item._id} className="flex items-center gap-3 p-3">
                                    <img
                                        src={item.image}
                                        alt={item.name}
                                        className="size-16 shrink-0 object-cover"
                                    />
                                    <div className="min-w-0 flex-1">
                                        <h3 className="line-clamp-2 text-sm font-medium leading-snug">
                                            {item.name}
                                        </h3>
                                        <p className="mt-1 text-xs text-muted-foreground">
                                            {Number(item.price).toLocaleString('vi-VN')}đ
                                            <span className="mx-1">×</span>
                                            {item.quantity}
                                            <span className="mx-1">-</span>
                                            {item.color}
                                        </p>
                                    </div>
                                    <div className="shrink-0 text-right text-sm font-semibold">
                                        {(Number(item.price) * item.quantity).toLocaleString('vi-VN')}đ
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </CardContent>

                    <CardFooter className="justify-between">
                        <div className="text-sm">
                            <span className="text-muted-foreground">
                                Tổng tiền ({order?.items.length} sản phẩm):{' '}
                            </span>
                            <span className="text-lg font-bold text-red-600">
                                {Number(order?.finalPrice).toLocaleString('vi-VN')}đ
                            </span>
                        </div>
                        <Button
                            variant={'outline'}
                            size={'lg'}
                        >
                            Mua lại
                        </Button>
                    </CardFooter>
                </Card>
                
                {/* Thông tin khách hàng */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">Thông tin khách hàng</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <dl className="divide-y text-sm">
                                <div className="flex items-start justify-between gap-6 py-3 first:pt-0 last:pb-0">
                                    <dt className="shrink-0 text-muted-foreground">Họ và tên</dt>
                                    <dd className="text-right font-medium">
                                        {order?.shippingAddress?.fullName}
                                    </dd>
                                </div>

                                <div className="flex items-start justify-between gap-6 py-3 first:pt-0 last:pb-0">
                                    <dt className="shrink-0 text-muted-foreground">Số điện thoại</dt>
                                    <dd className="text-right font-medium">
                                        {order?.shippingAddress?.phone}
                                    </dd>
                                </div>

                                <div className="flex items-start justify-between gap-6 py-3 first:pt-0 last:pb-0">
                                    <dt className="shrink-0 text-muted-foreground">Địa chỉ</dt>
                                    <dd className="max-w-[65%] text-right font-medium leading-snug">
                                        {[
                                            order?.shippingAddress?.detail,
                                            order?.shippingAddress?.ward,
                                            order?.shippingAddress?.province,
                                        ]
                                            .filter(Boolean)
                                            .join(', ')}
                                    </dd>
                                </div>

                                <div className="flex items-start justify-between gap-6 py-3 first:pt-0 last:pb-0">
                                    <dt className="shrink-0 text-muted-foreground">Ghi chú</dt>
                                    <dd className="max-w-[65%] text-right font-medium leading-snug">
                                        {order?.shippingAddress?.note || '-'}
                                    </dd>
                                </div>
                            </dl>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">Thông tin thanh toán</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <dl className="divide-y text-sm">
                                <div className="flex items-start justify-between gap-6 py-3 first:pt-0">
                                    <dt className="shrink-0 text-muted-foreground">Phương thức</dt>
                                    <dd className="text-right font-medium">
                                        {PAYMENT_METHOD_LABEL[order?.paymentMethod] ?? order?.paymentMethod}
                                    </dd>
                                </div>

                                <div className="flex items-center justify-between gap-6 py-3">
                                    <dt className="shrink-0 text-muted-foreground">Trạng thái</dt>
                                    <dd>
                                        {paymentStatus ? (
                                            <Badge
                                                variant="outline"
                                                className={cn('font-medium', paymentStatus.className)}
                                            >
                                                {paymentStatus.label}
                                            </Badge>
                                        ) : (
                                            <Badge variant="outline">{order?.paymentStatus}</Badge>
                                        )}
                                    </dd>
                                </div>

                                <div className="flex items-center justify-between gap-6 py-3">
                                    <dt className="text-muted-foreground">Tạm tính</dt>
                                    <dd className="font-medium">{formatVND(order?.totalPrice)}</dd>
                                </div>

                                <div className="flex items-center justify-between gap-6 py-3">
                                    <dt className="text-muted-foreground">Phí vận chuyển</dt>
                                    <dd className="font-medium">
                                        {shippingFee === 0 ? 'Miễn phí' : formatVND(shippingFee)}
                                    </dd>
                                </div>

                                {discount > 0 && (
                                    <div className="flex items-center justify-between gap-6 py-3">
                                        <dt className="text-muted-foreground">Giảm giá (voucher)</dt>
                                        <dd className="font-medium text-green-600 dark:text-green-400">
                                            -{formatVND(discount)}
                                        </dd>
                                    </div>
                                )}

                                <div className="flex items-center justify-between gap-6 pt-3">
                                    <dt className="font-semibold">Tổng thanh toán</dt>
                                    <dd className="text-lg font-bold text-red-600">
                                        {formatVND(order?.finalPrice)}
                                    </dd>
                                </div>
                            </dl>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </section>
    )
}

export default OrderDetail