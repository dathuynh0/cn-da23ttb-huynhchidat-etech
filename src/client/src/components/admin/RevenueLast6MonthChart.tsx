import {
    CartesianGrid,
    Line,
    LineChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis
} from 'recharts'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export interface RevenueItem {
    month: string
    revenue: number
    totalOrders: number
}

interface RevenueChartProps {
    data: RevenueItem[]
    title?: string
}

const formatVND = (value: number) => value.toLocaleString('vi-VN') + ' ₫'

export default function RevenueLast6MonthChart({
    data,
    title = 'Doanh thu 6 tháng gần nhất'
}: RevenueChartProps) {
    return (
        <Card>
            <CardHeader>
                <CardTitle className='font-bold'>{title}</CardTitle>
                <CardDescription>Dữ liệu ở mức tham khảo</CardDescription>
            </CardHeader>
            <CardContent>
                <ResponsiveContainer width="100%" height={350}>
                    <LineChart
                        data={data}
                        margin={{ top: 10, right: 20, left: 10, bottom: 0 }}
                    >
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="month" />
                        <YAxis tickFormatter={(v: number) => `${v / 1_000_000}tr`} />
                        <Tooltip
                            formatter={(value) => [formatVND(Number(value)), 'Doanh thu']}
                            labelFormatter={(label) => `Tháng ${label}`}
                        />
                        <Line
                            type="monotone"
                            dataKey="revenue"
                            stroke="#2563eb"
                            strokeWidth={2}
                            dot={{ r: 4 }}
                            activeDot={{ r: 6 }}
                        />
                    </LineChart>
                </ResponsiveContainer>
            </CardContent>
        </Card>
    )
}