import { useState } from 'react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer } from 'recharts'
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card'
import { NativeSelect, NativeSelectOption } from '../ui/native-select'

type Period = '1_day' | '7_day' | '30_day' | 'all_time'

interface TopProduct {
    _id: string
    name: string
    soldCount: number
    image?: { url: string }
}

type TopProducts = Record<Period, TopProduct[]>


const ROW_HEIGHT = 36

const truncate = (text: string, max = 22) =>
    text.length > max ? text.slice(0, max) + '…' : text

interface Props {
    topProducts: TopProducts
}

const TopProductsChart = ({ topProducts }: Props) => {
    const [period, setPeriod] = useState<Period>('all_time')

    const data = topProducts[period] ?? []
    const chartHeight = Math.max(data.length * ROW_HEIGHT + 40, 120)

    return (
        <Card className='w-full'>
            <CardHeader className='flex flex-row items-center justify-between space-y-0'>
                <CardTitle className='font-bold'>Top sản phẩm bán chạy</CardTitle>

                <NativeSelect value={period} onChange={(e) => setPeriod(e.target.value)}>
                    <NativeSelectOption value='all_time'>Toàn bộ thời gian</NativeSelectOption>
                    <NativeSelectOption value='1_day'>Trong 1 ngày qua</NativeSelectOption>
                    <NativeSelectOption value='7_day'>Trong 7 ngày qua</NativeSelectOption>
                    <NativeSelectOption value='30_day'>Trong 30 ngày qua</NativeSelectOption>
                </NativeSelect>
            </CardHeader>

            <CardContent>
                {data.length === 0 ? (
                    <p className='py-16 text-center text-sm text-muted-foreground'>
                        Chưa có dữ liệu trong khoảng thời gian này
                    </p>
                ) : (
                    <div className='w-full' style={{ height: chartHeight }}>
                        <ResponsiveContainer width='100%' height='100%'>
                            <BarChart
                                data={data}
                                layout='vertical'
                                margin={{ top: 0, right: 24, left: 8, bottom: 0 }}
                            >
                                <CartesianGrid strokeDasharray='3 3' horizontal={false} />
                                <XAxis type='number' allowDecimals={false} />
                                <YAxis
                                    type='category'
                                    dataKey='name'
                                    width={150}
                                    tick={{ fontSize: 12 }}
                                    tickFormatter={(value: string) => truncate(value)}
                                />
                                <Tooltip
                                    cursor={{ fill: 'rgba(0,0,0,0.05)' }}
                                    formatter={(value) => [`${value} sản phẩm`, 'Đã bán']}
                                    labelFormatter={(label) => String(label)} // tên đầy đủ khi hover
                                />
                                <Bar
                                    dataKey='soldCount'
                                    fill='#3b82f6'
                                    radius={[0, 4, 4, 0]}
                                    barSize={20}
                                    label={{ position: 'right', fontSize: 12 }}
                                />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                )}
            </CardContent>
        </Card>
    )
}

export default TopProductsChart