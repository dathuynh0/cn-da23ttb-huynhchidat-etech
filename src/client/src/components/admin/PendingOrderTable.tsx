import type { PendingOrder } from '@/types/other'
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card'


interface Props {
    pendingOrders: PendingOrder[]
}


// Thời gian đã chờ, ví dụ "2 giờ trước"
const timeAgo = (date: string) => {
    const minutes = Math.floor((Date.now() - new Date(date).getTime()) / 60000)
    if (minutes < 1) return 'Vừa xong'
    if (minutes < 60) return `${minutes} phút trước`
    const hours = Math.floor(minutes / 60)
    if (hours < 24) return `${hours} giờ trước`
    return `${Math.floor(hours / 24)} ngày trước`
}

const PendingOrdersTable = ({ pendingOrders }: Props) => {
    return (
        <Card>
            <CardHeader>
                <CardTitle className='font-bold'>Đơn hàng chờ xác nhận ({pendingOrders.length})</CardTitle>
            </CardHeader>

            <CardContent>
                {pendingOrders.length === 0 ? (
                    <p className='py-12 text-center text-sm text-muted-foreground'>
                        Không có đơn nào cần xử lý
                    </p>
                ) : (
                    <div className='overflow-x-auto'>
                        <table className='w-full text-sm'>
                            <thead>
                                <tr className='border-b text-left text-muted-foreground'>
                                    <th className='px-3 py-2 font-medium'>Mã đơn</th>
                                    <th className='px-3 py-2 font-medium'>Khách hàng</th>
                                    <th className='px-3 py-2 text-center font-medium'>Số lượng</th>
                                    <th className='px-3 py-2 text-right font-medium'>Tổng tiền</th>
                                    <th className='px-3 py-2 font-medium'>Thanh toán</th>
                                    <th className='px-3 py-2 font-medium'>Đã chờ</th>
                                </tr>
                            </thead>

                            <tbody>
                                {pendingOrders.map(order => {
                                    const totalQty = order.items.reduce((sum, i) => sum + i.quantity, 0)
                                    const waitingHours = (Date.now() - new Date(order.createdAt).getTime()) / 3600000

                                    return (
                                        <tr key={order._id} className='border-b last:border-0 hover:bg-muted/50'>
                                            <td className='px-3 py-2 font-mono text-xs'>
                                                #{order._id.slice(-6).toUpperCase()}
                                            </td>

                                            <td className='px-3 py-2'>
                                                <div className='flex items-center gap-2'>
                                                    {order.userId?.avatar ? (
                                                        <img
                                                            src={order.userId.avatar.url || 'https://res.cloudinary.com/cej2xyqc/image/upload/v1791794041/avatar-tr%E1%BA%AFng.jpg'}
                                                            alt={order.userId.fullName}
                                                            className='h-7 w-7 rounded-full object-cover'
                                                        />
                                                    ) : (
                                                        <div className='flex h-7 w-7 items-center justify-center rounded-full bg-muted text-xs font-medium'>
                                                            {order.userId?.fullName}
                                                        </div>
                                                    )}
                                                </div>
                                            </td>

                                            <td className='px-3 py-2 text-center'>{totalQty}</td>

                                            <td className='px-3 py-2 text-right font-medium'>
                                                {
                                                    new Intl.NumberFormat('vi-VN', {
                                                        style: 'currency',
                                                        currency: 'VND'
                                                    }).format(order.finalPrice)
                                                }
                                            </td>

                                            <td className='px-3 py-2 text-muted-foreground'>
                                                {order.paymentMethod ?? '-'}
                                            </td>

                                            {/* quá 24h chưa xử lý thì tô đỏ */}
                                            <td
                                                className={`px-3 py-2 ${
                                                    waitingHours >= 24
                                                        ? 'font-medium text-red-500'
                                                        : 'text-muted-foreground'
                                                }`}
                                            >
                                                {timeAgo(order.createdAt)}
                                            </td>
                                        </tr>
                                    )
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </CardContent>
        </Card>
    )
}

export default PendingOrdersTable