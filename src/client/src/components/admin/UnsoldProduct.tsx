import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, PackageX } from 'lucide-react'
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useAnalysisStore } from '@/stores/useAnalysisStore'
import { useCategoryStore } from '@/stores/useCategoryStore'
import { Field, FieldLabel } from '../ui/field'
import { NativeSelect, NativeSelectOption } from '../ui/native-select'
import type { Category, UnsoldProduct } from '@/types/other'
import { Card } from '../ui/card'

const LIMIT = 10

const formatVND = (value: number) =>
    new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value)

const formatDate = (iso: string) => new Date(iso).toLocaleDateString('vi-VN')

interface UnsoldProductsProps {
    unsoldProducts: UnsoldProduct[]
    categories: Category[]
    page: number
    setPage: () => void
    categoryId: string
    setCategoryId: () => void
    date: number
    setDate: () => void
    totalPages: number
}

export default function UnsoldProducts({ unsoldProducts, categories, page, setPage, categoryId, setCategoryId, date, setDate,  totalPages }: UnsoldProductsProps) {

    return (
        <Card className="space-y-4 p-6">
            <h1 className="text-base font-bold">Sản phẩm bán chậm / không bán được</h1>

            {/* Bộ lọc */}
            <div className="flex items-end gap-3">
                <Field>
                    <FieldLabel>Danh mục sản phẩm</FieldLabel>
                    <NativeSelect value={categoryId} 
                        onChange={(e) => {
                            setCategoryId(e.target.value)
                            setPage(1)
                        }}>
                        <NativeSelectOption value="">- Chọn danh mục -</NativeSelectOption>
                        {categories?.map((category) => (
                            <NativeSelectOption key={category._id} value={category._id}>
                                {category.name}
                            </NativeSelectOption>
                        ))}
                    </NativeSelect>
                </Field>
                <Field>
                    <FieldLabel>Thời gian</FieldLabel>
                    <NativeSelect 
                        value={date} 
                        onChange={(e) => {
                            setDate(Number(e.target.value))
                            setPage(1)
                        }}
                    >
                        <NativeSelectOption value={30}>1 tháng</NativeSelectOption>
                        <NativeSelectOption value={90}>3 tháng</NativeSelectOption>
                        <NativeSelectOption value={180}>6 tháng</NativeSelectOption>
                        <NativeSelectOption value={365}>1 năm</NativeSelectOption>
                    </NativeSelect>
                </Field>
                <Button
                    variant="outline"
                    onClick={() => {
                        setDate(30)
                        setCategoryId('')
                        setPage(1)
                    }}
                >
                    Xóa bộ lọc
                </Button>
            </div>

            {/* Bảng */}
            <div className="rounded-md border">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead className="w-12">#</TableHead>
                            <TableHead>Sản phẩm</TableHead>
                            <TableHead>Danh mục</TableHead>
                            <TableHead>Thương hiệu</TableHead>
                            <TableHead className="text-right">Tồn kho</TableHead>
                            <TableHead className="text-right">Đã bán</TableHead>
                            <TableHead className="text-right">Lượt xem</TableHead>
                            <TableHead className="text-right">Giá trị tồn</TableHead>
                            <TableHead>Ngày tạo</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {unsoldProducts.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={9} className="h-32 text-center">
                                    <div className="flex flex-col items-center gap-2 text-muted-foreground">
                                        <PackageX className="h-8 w-8" />
                                        Không có sản phẩm nào
                                    </div>
                                </TableCell>
                            </TableRow>
                        ) : (
                            unsoldProducts.map((p, index) => (
                                <TableRow key={p._id}>
                                    <TableCell>{(page - 1) * LIMIT + index + 1}</TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-3">
                                            {p.image?.url ? (
                                                <img
                                                    src={p.image.url}
                                                    alt={p.name}
                                                    className="h-10 w-10 rounded-md border object-cover"
                                                />
                                            ) : (
                                                <div className="h-10 w-10 rounded-md border bg-muted" />
                                            )}
                                            <span className="line-clamp-2 max-w-[260px] font-medium">
                                                {p.name}
                                            </span>
                                        </div>
                                    </TableCell>
                                    <TableCell>{p.categoryId?.name ?? '—'}</TableCell>
                                    <TableCell>{p.brandId?.name ?? '—'}</TableCell>
                                    <TableCell className="text-right">
                                        <Badge variant="secondary">{p.totalStock}</Badge>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <Badge variant={p.soldCount === 0 ? 'destructive' : 'outline'}>
                                            {p.soldCount}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="text-right">{p.countView}</TableCell>
                                    <TableCell className="text-right font-medium">
                                        {formatVND(p.stockValue)}
                                    </TableCell>
                                    <TableCell>{formatDate(p.createdAt)}</TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>

            {/* Phân trang */}
            {totalPages > 0 && (
                <div className="flex items-center justify-between">
                    <p className="text-sm text-muted-foreground">
                        Trang {page} / {totalPages}
                    </p>
                    <div className="flex gap-2">
                        <Button
                            variant="outline"
                            size="sm"
                            disabled={page <= 1}
                            onClick={() => setPage((p) => p - 1)}
                        >
                            <ChevronLeft className="mr-1 h-4 w-4" /> Trước
                        </Button>
                        <Button
                            variant="outline"
                            size="sm"
                            disabled={page >= totalPages}
                            onClick={() => setPage((p) => p + 1)}
                        >
                            Sau <ChevronRight className="ml-1 h-4 w-4" />
                        </Button>
                    </div>
                </div>
            )}
        </Card>
    )
}