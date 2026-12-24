import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card'
import type { StockVariant } from '@/types/other'
import { Button } from '../ui/button'

interface Props {
    outOfStock: StockVariant[]
    lowStock: StockVariant[]
}

type Tab = 'low' | 'out'

const LowStock = ({ outOfStock, lowStock }: Props) => {
    const [tab, setTab] = useState<Tab>('low')

    const list = tab === 'low' ? lowStock : outOfStock

    // ghép màu, RAM, dung lượng thành một dòng mô tả
    const describe = (v: StockVariant) =>
        [v.color, v.ram, v.storage].filter(Boolean).join(' · ')

    return (
        <Card>
            <CardHeader className='flex flex-row items-center justify-between space-y-0'>
                <CardTitle className='font-bold'>Cảnh báo tồn kho</CardTitle>

                <div className='flex gap-1 rounded-lg bg-muted p-1'>
                    <Button
                        variant={'ghost'}
                        onClick={() => setTab('low')}
                        className={`flex items-center gap-1 rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                            tab === 'low' ? 'bg-background shadow-sm' : 'text-muted-foreground hover:text-foreground'
                        }`}
                    >
                        Sắp hết ({lowStock.length})
                    </Button>
                    <Button
                        variant={'ghost'}
                        onClick={() => setTab('out')}
                        className={`flex items-center gap-1 rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                            tab === 'out' ? 'bg-background shadow-sm' : 'text-muted-foreground hover:text-foreground'
                        }`}
                    >
                        Hết hàng ({outOfStock.length})
                    </Button>
                </div>
            </CardHeader>

            <CardContent>
                {list.length === 0 ? (
                    <p className='py-12 text-center text-sm text-muted-foreground'>
                        {tab === 'low' ? 'Không có sản phẩm nào sắp hết hàng' : 'Không sản phẩm nào hết hàng'}
                    </p>
                ) : (
                    <ul className='space-y-3 overflow-y-auto pr-1'>
                        {list.map((v, index) => {
                            const isOut = v.quantity === 0

                            return (
                                <li key={`${tab}-${v._id ?? v.sku}-${index}`} className='flex items-center gap-3'>
                                    {v.image ? (
                                        <img
                                            src={v.image.url}
                                            alt={v.name}
                                            className='h-10 w-10 shrink-0 rounded-md border object-cover'
                                        />
                                    ) : (
                                        <div className='h-10 w-10 shrink-0 rounded-md border bg-muted' />
                                    )}

                                    <div className='min-w-0 flex-1'>
                                        <div className='truncate text-sm font-medium' title={v.name}>
                                            {v.name}
                                        </div>
                                        <div className='truncate text-xs text-muted-foreground'>
                                            {describe(v)} · SKU: {v.sku}
                                        </div>
                                    </div>

                                    <div
                                        className={`shrink-0 text-sm font-semibold ${
                                            isOut ? 'text-red-500' : 'text-amber-600'
                                        }`}
                                    >
                                        {isOut ? 'Hết' : `Còn ${v.quantity}`}
                                    </div>
                                </li>
                            )
                        })}
                    </ul>
                )}
            </CardContent>
        </Card>
    )
}

export default LowStock