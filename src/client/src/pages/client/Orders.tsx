import { useUserStore } from "@/stores/useUserStore"
import { useEffect, useState } from "react"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { cn } from '@/lib/utils'
import { Clock, CheckCircle2, Loader2, Truck, PackageCheck, XCircle, ChevronRightIcon } from 'lucide-react'
import type { LucideIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Link } from "react-router-dom"
import { Skeleton } from "@/components/ui/skeleton"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog"


export type OrderStatus =
    | 'pending'
    | 'confirmed'
    | 'processing'
    | 'shipping'
    | 'delivered'
    | 'canceled'

const STATUS_CONFIG: Record<OrderStatus, { label: string; className: string; icon: LucideIcon }> = {
    pending: {
        label: 'Đang chờ xác nhận',
        className:
            'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30',
        icon: Clock,
    },
    confirmed: {
        label: 'Đã xác nhận',
        className:
            'bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-500/15 dark:text-blue-300 dark:border-blue-500/30',
        icon: CheckCircle2,
    },
    processing: {
        label: 'Đang xử lý',
        className:
            'bg-purple-100 text-purple-800 border-purple-200 dark:bg-purple-500/15 dark:text-purple-300 dark:border-purple-500/30',
        icon: Loader2,
    },
    shipping: {
        label: 'Đang giao hàng',
        className:
            'bg-sky-100 text-sky-800 border-sky-200 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-500/30',
        icon: Truck,
    },
    delivered: {
        label: 'Đã giao',
        className:
            'bg-green-100 text-green-800 border-green-200 dark:bg-green-500/15 dark:text-green-300 dark:border-green-500/30',
        icon: PackageCheck,
    },
    canceled: {
        label: 'Đã hủy',
        className:
            'bg-red-100 text-red-800 border-red-200 dark:bg-red-500/15 dark:text-red-300 dark:border-red-500/30',
        icon: XCircle,
    },
}


interface OrderStatusBadgeProps {
    status: OrderStatus
    className?: string
}

export function OrderStatusBadge({ status, className }: OrderStatusBadgeProps) {
    const config = STATUS_CONFIG[status]

    const Icon = config?.icon

    return (
        <Badge variant="outline" className={cn('gap-1 font-medium', config?.className, className)}>
            {Icon && <Icon className="h-3 w-3" />}
            {config?.label}
        </Badge>
    )
}


const Orders = () => {
    const orders = useUserStore(s => s.orders)
    const getOrderByUser = useUserStore(s => s.getOrderByUser)
    const userLoading = useUserStore(s => s.userLoading)
    const cancelOrder = useUserStore(s => s.cancelOrder)

    const [status, setStatus] = useState('')

    useEffect(() => {
        getOrderByUser(status)
    }, [status])

    useEffect(() => {
        document.title = 'Tất cả đơn hàng'
    }, [])

    const handleCancelOrder = async (orderId: string) => {
        await cancelOrder(orderId)
    }

    return (
        <section className="bg-white shadow-md p-6">
             <Tabs value={status} onValueChange={setStatus} className="w-full">
                <TabsList className={'w-full'}>
                    {/* enum: ['pending', 'confirmed', 'processing', 'shipping', 'delivered', 'canceled'], */}
                    <TabsTrigger value="">Tất cả</TabsTrigger>
                    <TabsTrigger value="pending">Đang chờ xác nhận</TabsTrigger>
                    <TabsTrigger value="confirmed">Đã xác nhận</TabsTrigger>
                    <TabsTrigger value="processing">Đang xử lý</TabsTrigger>
                    <TabsTrigger value="shipping">Đang giao hàng</TabsTrigger>
                    <TabsTrigger value="delivered">Đã giao</TabsTrigger>
                    <TabsTrigger value="canceled">Đã hủy</TabsTrigger>
                </TabsList>
                {
                    <TabsContent value={status} className="space-y-4">
                        {userLoading ? (
                            Array.from({ length: 3 }).map((_, i) => (
                                <Card key={i}>
                                    <CardContent className="space-y-3">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-4">
                                                <Skeleton className="h-4 w-32" />
                                                <Skeleton className="h-4 w-28" />
                                            </div>
                                            <Skeleton className="h-6 w-28 rounded-full" />
                                        </div>

                                        <div className="flex items-center gap-3 rounded-lg border p-3">
                                            <Skeleton className="size-16 shrink-0" />
                                            <div className="flex-1 space-y-2">
                                                <Skeleton className="h-4 w-3/4" />
                                                <Skeleton className="h-3 w-1/3" />
                                            </div>
                                            <Skeleton className="h-4 w-20" />
                                        </div>
                                    </CardContent>
                                    <CardFooter className="justify-between">
                                        <Skeleton className="h-5 w-48" />
                                        <Skeleton className="h-5 w-24" />
                                    </CardFooter>
                                </Card>
                            ))
                        ) : orders.length === 0 ? (
                            <p className="py-10 text-center text-muted-foreground">
                                Chưa có đơn hàng nào
                            </p>
                        ) : (
                            orders.map((order) => (
                                <Card key={order._id}>
                                    <CardContent className="space-y-3">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-4 text-sm">
                                                <p className="text-muted-foreground">
                                                    Đơn hàng:{' '}
                                                    <span className="font-bold text-foreground">{order.orderCode}</span>
                                                </p>
                                                <p className="text-muted-foreground">
                                                    Ngày đặt:{' '}
                                                    <span className="font-bold text-foreground">
                                                        {new Date(order.createdAt).toLocaleDateString('vi-VN')}
                                                    </span>
                                                </p>
                                            </div>
                                            <OrderStatusBadge status={order.status} />
                                        </div>

                                        <ul className="divide-y rounded-lg border">
                                            {order.items.map((item) => (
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
                                        <div className="text-sm space-x-2">
                                            <span className="text-muted-foreground">
                                                Tổng tiền ({order.items.length} sản phẩm):{' '}
                                            </span>
                                            <span className="text-lg font-bold text-red-600">
                                                {Number(order.finalPrice).toLocaleString('vi-VN')}đ
                                            </span>
                                            <AlertDialog>
                                                <AlertDialogTrigger render={<Button disabled={order.status === 'canceled' || order.status === 'delivered'} size={'sm'} variant="outline">Hủy đơn hàng</Button>} />
                                                <AlertDialogContent>
                                                    <AlertDialogHeader>
                                                    <AlertDialogTitle>Hủy đơn hàng {order.orderCode}</AlertDialogTitle>
                                                    {/* <AlertDialogDescription>
                                                        This action cannot be undone. This will permanently delete your
                                                        account from our servers.
                                                    </AlertDialogDescription> */}
                                                    </AlertDialogHeader>
                                                    <AlertDialogFooter>
                                                    <AlertDialogCancel>Thoát</AlertDialogCancel>
                                                    <AlertDialogAction onClick={() => handleCancelOrder(order._id)}>Hủy đơn hàng</AlertDialogAction>
                                                    </AlertDialogFooter>
                                                </AlertDialogContent>
                                            </AlertDialog>
                                        </div>
                                        <Link
                                            to={`/account/orders/order-detail/${order._id}`}
                                            className="flex items-center text-sm text-blue-600 hover:underline dark:text-blue-400"
                                        >
                                            Xem chi tiết <ChevronRightIcon className="h-4 w-4" />
                                        </Link>
                                    </CardFooter>
                                </Card>
                            ))
                        )}
                    </TabsContent>
                }
            </Tabs>
        </section>
    )
}

export default Orders