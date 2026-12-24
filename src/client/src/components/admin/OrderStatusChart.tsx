import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card'
import { Link } from 'react-router-dom'

type OrderStatusKey = 'pending' | 'confirmed' | 'processing' | 'delivered' | 'canceled'
type OrderStatus = Record<OrderStatusKey, number>

// Nhãn tiếng Việt và màu cho từng trạng thái
const STATUS_CONFIG: Record<OrderStatusKey, { label: string; color: string }> = {
    pending:    { label: 'Chờ xác nhận', color: '#f59e0b' },
    confirmed:  { label: 'Đã xác nhận',  color: '#3b82f6' },
    processing: { label: 'Đang xử lý',   color: '#8b5cf6' },
    delivered:  { label: 'Đã giao',      color: '#22c55e' },
    canceled:   { label: 'Đã hủy',       color: '#ef4444' }
}

interface Props {
    orderStatus: OrderStatus
}

const OrderStatusChart = ({ orderStatus }: Props) => {
    const data = (Object.keys(STATUS_CONFIG) as OrderStatusKey[]).map(key => ({
        key,
        name: STATUS_CONFIG[key].label,
        value: orderStatus[key],
        color: STATUS_CONFIG[key].color
    }))

    const total = data.reduce((sum, d) => sum + d.value, 0)
    const chartData = data.filter(d => d.value > 0) // ẩn trạng thái 0 đơn khỏi hình

    return (
        <Card className='w-full'>
            <CardHeader className='flex items-center justify-between'>
                <CardTitle className='font-bold'>Trạng thái đơn hàng</CardTitle>
                <Link to={'/admin/orders'} className='text-muted-foreground'>
                    Xem chi tiết
                </Link>
            </CardHeader>
            <CardContent>
                {total === 0 ? (
                    <p className='py-20 text-center text-sm text-muted-foreground'>
                        Chưa có đơn hàng nào
                    </p>
                ) : (
                    <div className='relative h-[280px] w-full'>
                        <ResponsiveContainer width='100%' height='100%'>
                            <PieChart>
                                <Pie
                                    data={chartData}
                                    dataKey='value'
                                    nameKey='name'
                                    innerRadius={65}
                                    outerRadius={100}
                                    paddingAngle={2}
                                    label={({ value }) => value}
                                >
                                    {chartData.map(d => (
                                        <Cell key={d.key} fill={d.color} />
                                    ))}
                                </Pie>
                                <Tooltip formatter={(value) => `${value} đơn`} />
                                <Legend />
                            </PieChart>
                        </ResponsiveContainer>

                        {/* Tổng số đơn ở giữa donut */}
                        <div className='pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-[62%] text-center'>
                            <div className='text-2xl font-bold'>{total}</div>
                            <div className='text-xs text-muted-foreground'>Tổng đơn</div>
                        </div>
                    </div>
                )}
            </CardContent>
        </Card>
    )
}

export default OrderStatusChart