import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Textarea } from "@/components/ui/textarea"
import { useImportReceiptStore } from "@/stores/useImportReceiptStore"
import { useProductStore } from "@/stores/useProductStore"
import { useSupplierStore } from "@/stores/useSupplierStore"
import { Eye, PackagePlus, Plus, Printer, RotateCcw, Trash2 } from "lucide-react"
import { useEffect, useMemo, useRef, useState } from "react"
import { useFieldArray, useForm, useWatch } from "react-hook-form"
import type { ImportReceipt } from "@/types/other"
import { Spinner } from "@/components/ui/spinner"
import { useSearchParams } from "react-router-dom"
import PaginationAdmin from "@/components/admin/PaginationAdmin"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { useReactToPrint } from 'react-to-print';
import PrintImport from "@/components/admin/PrintImport"


const emptyItem = { productId: "", sku: "", color: "", quantity: 1, importPrice: 0 }
const formatVND = (n) => Number(n || 0).toLocaleString("vi-VN") + " ₫"

const WarehouseManager = () => {
    const { products, getProductByAdmin } = useProductStore()
    const { suppliers, getSupplierByUser } = useSupplierStore()
    const { importReceipts, getImport, createImportReceipt, importLoading, total } = useImportReceiptStore()

    const [searchParams, setSearchParams] = useSearchParams()
    const page = parseInt(searchParams.get('page')) || 1 
    const search = searchParams.get('search')

    const [code, setCode] = useState('')

    const [selected, setSelected] = useState<ImportReceipt | null>(null)
    const printRef = useRef<HTMLDivElement>(null);
    const handlePrint = useReactToPrint({
        contentRef: printRef,
        documentTitle: `Phieu-nhap-${selected?.code}`,
    });

    const {
        register,
        control,
        handleSubmit,
        reset,
        getValues,
        setValue,
    } = useForm<ImportReceipt>({
        defaultValues: {
            supplierId: "",
            note: "",
            items: [emptyItem],
        },
    })

    const { fields, append, remove } = useFieldArray({ control, name: "items" })

    const watchedItems = useWatch({ control, name: "items" }) || []

    useEffect(() => {
        getProductByAdmin()
        getSupplierByUser()
    }, [])

    useEffect(() => {
        const timer = setTimeout(() => {
            if (code === search) return
            setSearchParams((prev) => {
                const next = new URLSearchParams(prev)
                if (code) next.set('search', code)
                else next.delete('search')
                next.set('page', '1')
                return next
            })
        }, 1000)

        return () => clearTimeout(timer)
    })

    useEffect(() => {
        getImport(page, search)
    }, [page, search])

    const productMap = useMemo(
        () => Object.fromEntries((products || []).map((p) => [p._id, p])),
        [products]
    )

    // Lấy danh sách phiên bản / màu theo lựa chọn của từng dòng
    const getVariants = (productId) => productMap[productId]?.variants || []
    const getColors = (productId, sku) => {
        const variant = getVariants(productId).find((v) => v.sku === sku)
        const colors = (variant?.attributes || []).map((a) => a.color).filter(Boolean)
        return [...new Set(colors)]
    }

    // Không cho trùng cả bộ (sản phẩm + phiên bản + màu) giữa các dòng
    const validateUniqueRow = (index) => {
        const items = getValues("items")
        const cur = items[index]
        const duplicated = items.some(
            (i, idx) =>
                idx !== index &&
                i.productId === cur.productId &&
                i.sku === cur.sku &&
                i.color === cur.color
        )
        return !duplicated || "Dòng này đã có trong phiếu"
    }

    const handleProductChange = (index, productId) => {
        setValue(`items.${index}.productName`, productMap[productId]?.name || "")
        setValue(`items.${index}.sku`, "")
        setValue(`items.${index}.color`, "")
    }

    const onSubmit = async (data: ImportReceipt) => {
        const success = await createImportReceipt(data.supplierId, data.items, data.note)
        if (success) {
            reset()
        }
    }


    if (importLoading) {
        return (
            <div className="min-h-[90vh] flex items-center justify-center bg-black/10 z-20">
                <Spinner/> Đang tải dữ liệu ...
            </div>
        )
    }

    return (
        <section className="p-4 space-y-4">
            <Breadcrumb>
                <BreadcrumbList>
                    <BreadcrumbItem>
                        <BreadcrumbLink href="/admin">Quản trị</BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                        <BreadcrumbPage>Quản lý nhập hàng</BreadcrumbPage>
                    </BreadcrumbItem>
                </BreadcrumbList>
            </Breadcrumb>

            <h1 className="text-xl font-bold">Quản lý nhập hàng</h1>

            <form onSubmit={handleSubmit(onSubmit)} className="">
                <Card>
                    <CardHeader>
                        <CardTitle className="font-bold">Danh sách hàng nhập</CardTitle>
                        <CardDescription>Chọn sản phẩm, phiên bản và màu sắc cho từng dòng</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <Field>
                            <FieldLabel>Nhà cung cấp</FieldLabel>
                            <NativeSelect {...register("supplierId", { required: "Vui lòng chọn nhà cung cấp" })}>
                                <NativeSelectOption value="">- Nhà cung cấp -</NativeSelectOption>
                                {suppliers?.map((s) => (
                                    <NativeSelectOption key={s._id} value={s._id}>
                                        {s.name}
                                    </NativeSelectOption>
                                ))}
                            </NativeSelect>
                        </Field>

                        <Field>
                            <FieldLabel>Ghi chú</FieldLabel>
                            <Textarea
                                rows={4}
                                {...register("note")}
                                placeholder="Ghi chú cho phiếu nhập (không bắt buộc)"
                            />
                        </Field>

                        <div className="overflow-x-auto rounded-md border">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead className="w-10 text-center">#</TableHead>
                                        <TableHead className="min-w-48">Sản phẩm</TableHead>
                                        <TableHead className="min-w-36">Phiên bản</TableHead>
                                        <TableHead className="min-w-32">Màu sắc</TableHead>
                                        <TableHead className="w-28">Số lượng</TableHead>
                                        <TableHead className="w-40">Giá nhập (₫)</TableHead>
                                        <TableHead className="w-36 text-right">Thành tiền</TableHead>
                                        <TableHead className="w-12" />
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {fields.map((field, index) => {
                                        const row = watchedItems[index] || {}
                                        const qty = Number(row.quantity) || 0
                                        const price = Number(row.importPrice) || 0
                                        const variants = getVariants(row.productId)
                                        const colors = getColors(row.productId, row.sku)

                                        return (
                                            <TableRow key={field.id}>
                                                <TableCell className="align-top text-center pt-4 text-muted-foreground">
                                                    {index + 1}
                                                </TableCell>

                                                <TableCell className="align-top">
                                                    <NativeSelect
                                                        {...register(`items.${index}.productId`, {
                                                            required: "Chọn sản phẩm",
                                                            onChange: (e) => handleProductChange(index, e.target.value),
                                                        })}
                                                    >
                                                        <NativeSelectOption value="">- Sản phẩm -</NativeSelectOption>
                                                        {products?.map((p) => (
                                                            <NativeSelectOption key={p._id} value={p._id}>
                                                                {p.name}
                                                            </NativeSelectOption>
                                                        ))}
                                                    </NativeSelect>
                                                </TableCell>

                                                <TableCell className="align-top">
                                                    <NativeSelect
                                                        disabled={!row.productId}
                                                        {...register(`items.${index}.sku`, {
                                                            required: "Chọn phiên bản",
                                                            onChange: () => setValue(`items.${index}.color`, ""),
                                                        })}
                                                    >
                                                        <NativeSelectOption value="">- Phiên bản -</NativeSelectOption>
                                                        {variants.map((v) => (
                                                            <NativeSelectOption key={v.sku} value={v.sku}>
                                                                {v.sku}
                                                            </NativeSelectOption>
                                                        ))}
                                                    </NativeSelect>
                                                </TableCell>

                                                <TableCell className="align-top">
                                                    <NativeSelect
                                                        disabled={!row.sku}
                                                        {...register(`items.${index}.color`, {
                                                            required: "Chọn màu",
                                                            validate: () => validateUniqueRow(index),
                                                        })}
                                                    >
                                                        <NativeSelectOption value="">- Màu -</NativeSelectOption>
                                                        {colors.map((c) => (
                                                            <NativeSelectOption key={c} value={c}>
                                                                {c}
                                                            </NativeSelectOption>
                                                        ))}
                                                    </NativeSelect>
                                                </TableCell>

                                                <TableCell className="align-top">
                                                    <Input
                                                        type="number"
                                                        min={1}
                                                        {...register(`items.${index}.quantity`, {
                                                            valueAsNumber: true,
                                                            required: "Nhập số lượng",
                                                            min: { value: 1, message: "Tối thiểu 1" },
                                                            validate: (v) => Number.isInteger(v) || "Phải là số nguyên",
                                                        })}
                                                    />
                                                </TableCell>

                                                <TableCell className="align-top">
                                                    <Input
                                                        type="number"
                                                        min={0}
                                                        {...register(`items.${index}.importPrice`, {
                                                            valueAsNumber: true,
                                                            required: "Nhập giá nhập",
                                                            min: { value: 0, message: "Giá không được âm" },
                                                        })}
                                                    />
                                                </TableCell>

                                                <TableCell className="align-top text-right pt-4 font-medium">
                                                    {formatVND(qty * price)}
                                                </TableCell>

                                                <TableCell className="align-top">
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="icon"
                                                        disabled={fields.length === 1}
                                                        onClick={() => remove(index)}
                                                    >
                                                        <Trash2 className="size-4 text-destructive" />
                                                    </Button>
                                                </TableCell>
                                            </TableRow>
                                        )
                                    })}
                                </TableBody>
                            </Table>
                        </div>

                        <Button type="button" variant="outline" onClick={() => append(emptyItem)}>
                            <Plus className="size-4" /> Thêm sản phẩm
                        </Button>
                    </CardContent>
                    <CardFooter>
                        <div className="flex items-center gap-3">
                            <Button
                                variant='outline'
                                type="reset"
                            >
                                <RotateCcw className="size-4"/> Làm mới
                            </Button>
                            <Button 
                                variant='ghost'
                                type="submit" 
                                className="flex-1 bg-blue-900 text-white"
                            >
                                <PackagePlus className="size-4" /> Tạo phiếu nhập
                            </Button>
                        </div>
                    </CardFooter>
                </Card>
            </form>

            <div className="flex items-center justify-between">
                <h2 className="font-bold">Lịch sử nhập hàng</h2>
                <Input className="max-w-md" placeholder="Tìm theo mã" value={code} onChange={(e) => setCode(e.target.value)}/>
            </div>
                <div className="overflow-x-auto rounded-md border">
                    <Table>
                        <TableHeader>
                            <TableRow className="bg-gray-100">
                                <TableHead>Mã phiếu nhập</TableHead>
                                <TableHead>Nhà cung cấp</TableHead>
                                <TableHead>Ngày nhập</TableHead>
                                <TableHead className="text-right">Tổng hóa đơn</TableHead>
                                <TableHead className="w-24 text-center">Hành động</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {importReceipts?.length ? (
                                importReceipts.map((r) => (
                                    <TableRow key={r._id}>
                                        <TableCell className="font-medium">{r.code}</TableCell>
                                        <TableCell>{r.supplierId?.name}</TableCell>
                                        <TableCell>{new Date(r.createdAt).toLocaleDateString('vi-VN', {
                                                hour: '2-digit',
                                                minute: '2-digit',
                                                day: '2-digit',
                                                month: '2-digit',
                                                year: 'numeric'
                                            })}
                                        </TableCell>
                                        <TableCell className="text-right font-medium">
                                            {formatVND(r.total)}
                                        </TableCell>
                                        <TableCell className="text-center">
                                            <Button 
                                                variant="ghost" 
                                                size="icon"
                                                className={'bg-blue-100 text-blue-600 hover:text-blue-900'}
                                                title='Xem chi tiết'
                                                onClick={() => setSelected(r)}
                                            >
                                                <Eye className="size-4" />
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                                        Chưa có phiếu nhập nào
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </div>
            <Dialog open={!!selected} onOpenChange={(open) => !open && setSelected(null)}>
                <DialogContent className="sm:max-w-3xl">
                    <DialogHeader>
                        <div className="flex items-start justify-between gap-4 pr-8">
                            <div className="space-y-1.5">
                                <DialogTitle className="font-bold">Phiếu nhập {selected?.code}</DialogTitle>
                                <DialogDescription>
                                    {selected?.supplierId?.name} -{' '}
                                    {selected?.createdAt &&
                                        new Date(selected.createdAt).toLocaleDateString('vi-VN', {
                                            hour: '2-digit',
                                            minute: '2-digit',
                                            day: '2-digit',
                                            month: '2-digit',
                                            year: 'numeric',
                                        })}
                                </DialogDescription>
                            </div>

                            <Button variant='outline' size="sm" onClick={() => handlePrint()}>
                                <Printer className="mr-2 h-4 w-4" />
                                In hóa đơn
                            </Button>
                        </div>

                        <div style={{ display: 'none' }}>
                            <PrintImport ref={printRef} data={selected} formatVND={formatVND} />
                        </div>
                    </DialogHeader>

                    <div className="rounded-md border overflow-x-auto">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Phiên bản</TableHead>
                                    <TableHead>Màu</TableHead>
                                    <TableHead className="text-right">SL</TableHead>
                                    <TableHead className="text-right">Giá nhập</TableHead>
                                    <TableHead className="text-right">Thành tiền</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {selected?.items?.map((it, idx) => (
                                    <TableRow key={idx}>
                                        <TableCell>{it.sku}</TableCell>
                                        <TableCell>{it.color}</TableCell>
                                        <TableCell className="text-right">{it.quantity}</TableCell>
                                        <TableCell className="text-right">{formatVND(it.importPrice)}</TableCell>
                                        <TableCell className="text-right">
                                            {formatVND(it.quantity * it.importPrice)}
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>

                    {selected?.note && (
                        <p className="text-sm text-muted-foreground">Ghi chú: {selected.note}</p>
                    )}

                    <div className="flex justify-end border-t pt-3 font-bold">
                        Tổng tiền: <span className="ml-2 text-primary">{formatVND(selected?.total)}</span>
                    </div>
                </DialogContent>
            </Dialog>
            { total > 1 && <PaginationAdmin currentPage={page} totalPage={total} /> }
        </section>
    )
}

export default WarehouseManager