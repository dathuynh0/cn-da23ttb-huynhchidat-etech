import { useEffect, useState, type ReactNode } from "react"
import { useSearchParams } from "react-router-dom"
import { Ban, Banknote, CircleCheck, Trash2, Undo2 } from "lucide-react"
import {
    AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
    AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import {
    Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import PaginationAdmin from "@/components/admin/PaginationAdmin"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { useReservation } from "@/stores/useReservationStore"

const STATUS_LABELS = {
    pending: "Chờ liên hệ",
    contacted: "Đã liên hệ",
    confirmed: "Đã xác nhận",
    completed: "Hoàn tất",
    cancelled: "Đã hủy",
}

const PAYMENT_LABELS = {
    unpaid: "Chưa cọc",
    paid: "Đã cọc",
    failed: "Thanh toán lỗi",
    refund_pending: "Chờ hoàn cọc",
    refunded: "Đã hoàn cọc",
    forfeited: "Mất cọc",
}

type Status = keyof typeof STATUS_LABELS
type Payment = keyof typeof PAYMENT_LABELS

const currency = new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" })

// Hộp thoại xác nhận dùng chung
const Confirm = ({ trigger, title, description, onConfirm, disabled, children }: {
    trigger: ReactNode
    title: string
    description: string
    onConfirm: () => void
    disabled?: boolean
    children?: ReactNode
}) => (
    <AlertDialog>
        <AlertDialogTrigger asChild>{trigger}</AlertDialogTrigger>
        <AlertDialogContent>
            <AlertDialogHeader>
                <AlertDialogTitle>{title}</AlertDialogTitle>
                <AlertDialogDescription>{description}</AlertDialogDescription>
            </AlertDialogHeader>
            {children}
            <AlertDialogFooter>
                <AlertDialogCancel>Đóng</AlertDialogCancel>
                <AlertDialogAction disabled={disabled} onClick={onConfirm}>Xác nhận</AlertDialogAction>
            </AlertDialogFooter>
        </AlertDialogContent>
    </AlertDialog>
)

const ReservationManager = () => {
    const reservations = useReservation((s) => s.reservations)
    const total = useReservation((s) => s.total)
    const getReservations = useReservation((s) => s.getReservations)
    const updateReservationStatus = useReservation((s) => s.updateReservationStatus)
    const confirmDeposit = useReservation((s) => s.confirmDeposit)
    const markRefunded = useReservation((s) => s.markRefunded)
    const deleteReservation = useReservation((s) => s.deleteReservation)

    const [transactionId, setTransactionId] = useState("")
    const [searchParams, setSearchParams] = useSearchParams()
    const page = Number(searchParams.get("page")) || 1
    const status = searchParams.get("status") ?? ""
    const paymentStatus = searchParams.get("payment") ?? ""

    const reload = () => getReservations(page, status, paymentStatus)

    useEffect(() => {
        getReservations(page, status, paymentStatus)
    }, [getReservations, page, status, paymentStatus])

    const setFilter = (key: string, value: string) => {
        const next = new URLSearchParams(searchParams)
        if (value) next.set(key, value)
        else next.delete(key)
        next.set("page", "1")
        setSearchParams(next)
    }

    const handleDelete = async (id: string) => {
        await deleteReservation(id)
        reload()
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
                        <BreadcrumbPage>Đặt sản phẩm</BreadcrumbPage>
                    </BreadcrumbItem>
                </BreadcrumbList>
            </Breadcrumb>

            <div className="flex flex-wrap items-center justify-between gap-3">
                <h1 className="text-lg font-bold">Đơn đặt trước</h1>
                <div className="flex flex-wrap gap-2">
                    <NativeSelect aria-label="Lọc theo trạng thái" value={status} onChange={(e) => setFilter("status", e.target.value)}>
                        <NativeSelectOption value="">Tất cả trạng thái</NativeSelectOption>
                        {Object.entries(STATUS_LABELS).map(([value, label]) => (
                            <NativeSelectOption key={value} value={value}>{label}</NativeSelectOption>
                        ))}
                    </NativeSelect>
                    <NativeSelect aria-label="Lọc theo tiền cọc" value={paymentStatus} onChange={(e) => setFilter("payment", e.target.value)}>
                        <NativeSelectOption value="">Tất cả tiền cọc</NativeSelectOption>
                        {Object.entries(PAYMENT_LABELS).map(([value, label]) => (
                            <NativeSelectOption key={value} value={value}>{label}</NativeSelectOption>
                        ))}
                    </NativeSelect>
                    <Button variant="outline" onClick={reload}>Tải lại</Button>
                </div>
            </div>

            <div className="overflow-x-auto rounded-lg border">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Khách hàng</TableHead>
                            <TableHead>Sản phẩm</TableHead>
                            <TableHead>Ngày đặt</TableHead>
                            <TableHead>Tiền cọc</TableHead>
                            <TableHead>Trạng thái</TableHead>
                            <TableHead className="text-right">Thao tác</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {reservations.length === 0 && (
                            <TableRow>
                                <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                                    Chưa có đơn đặt trước nào
                                </TableCell>
                            </TableRow>
                        )}
                        {reservations.map((item) => {
                            const payment = (item.payment?.status ?? "unpaid") as Payment
                            const closed = item.status === "completed" || item.status === "cancelled"
                            const canConfirm = !closed && (item.depositAmount ?? 0) > 0 && (payment === "unpaid" || payment === "failed")
                            const canDelete = payment === "unpaid" || payment === "failed"

                            return (
                                <TableRow key={item._id}>
                                    <TableCell>
                                        <p className="font-medium">{item.fullName}</p>
                                        <a href={`tel:${item.phone}`} className="block hover:underline">{item.phone}</a>
                                        <span className="text-muted-foreground">{item.email}</span>
                                    </TableCell>
                                    <TableCell className="max-w-56 whitespace-normal">
                                        <p>{item.productName}</p>
                                        <p className="text-muted-foreground">{[item.storage, item.color].filter(Boolean).join(", ")}</p>
                                        {item.note && <p className="text-muted-foreground">Ghi chú: {item.note}</p>}
                                    </TableCell>
                                    <TableCell>
                                        <p>{new Date(item.createdAt).toLocaleDateString("vi-VN")}</p>
                                        <p className="text-muted-foreground">{item.code}</p>
                                    </TableCell>
                                    <TableCell>
                                        <p>{currency.format(item.depositAmount ?? 0)}</p>
                                        <p className={payment === "paid" ? "font-medium text-green-600" : "text-muted-foreground"}>
                                            {PAYMENT_LABELS[payment]}
                                        </p>
                                    </TableCell>
                                    <TableCell>
                                        <NativeSelect
                                            aria-label="Trạng thái đơn"
                                            value={item.status}
                                            disabled={closed}
                                            onChange={async (e) => {
                                                await updateReservationStatus(item._id, e.target.value as Status)
                                                reload()
                                            }}
                                        >
                                            {Object.entries(STATUS_LABELS).map(([value, label]) => (
                                                <NativeSelectOption key={value} value={value}>{label}</NativeSelectOption>
                                            ))}
                                        </NativeSelect>
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex items-center justify-end gap-1">
                                            {canConfirm && (
                                                <Confirm
                                                    trigger={
                                                        <Button variant="ghost" size="icon" aria-label="Xác nhận cọc" title="Xác nhận cọc" onClick={() => setTransactionId("")}>
                                                            <Banknote className="size-4 text-blue-600" />
                                                        </Button>
                                                    }
                                                    title="Xác nhận đã nhận tiền cọc?"
                                                    description={`Nhập mã giao dịch chuyển khoản của ${item.fullName}.`}
                                                    disabled={!transactionId.trim()}
                                                    onConfirm={async () => {
                                                        await confirmDeposit(item._id, "bank_transfer", transactionId.trim())
                                                        reload()
                                                    }}
                                                >
                                                    <Input aria-label="Mã giao dịch" placeholder="Mã giao dịch" value={transactionId} onChange={(e) => setTransactionId(e.target.value)} />
                                                </Confirm>
                                            )}

                                            {!closed && payment === "paid" && item.status !== "confirmed" && (
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    aria-label="Xác nhận đơn"
                                                    title="Xác nhận đơn"
                                                    onClick={async () => {
                                                        await updateReservationStatus(item._id, "confirmed")
                                                        reload()
                                                    }}
                                                >
                                                    <CircleCheck className="size-4 text-green-600" />
                                                </Button>
                                            )}

                                            {payment === "refund_pending" && (
                                                <Confirm
                                                    trigger={
                                                        <Button variant="ghost" size="icon" aria-label="Đã hoàn cọc" title="Đã hoàn cọc">
                                                            <Undo2 className="size-4 text-purple-600" />
                                                        </Button>
                                                    }
                                                    title="Đã chuyển trả tiền cọc?"
                                                    description={`Chỉ xác nhận sau khi đã hoàn tiền cho ${item.fullName}.`}
                                                    onConfirm={async () => {
                                                        await markRefunded(item._id)
                                                        reload()
                                                    }}
                                                />
                                            )}

                                            {!closed && (
                                                <Confirm
                                                    trigger={
                                                        <Button variant="ghost" size="icon" aria-label="Hủy đơn" title="Hủy đơn">
                                                            <Ban className="size-4 text-orange-600" />
                                                        </Button>
                                                    }
                                                    title="Hủy đơn đặt trước?"
                                                    description={payment === "paid"
                                                        ? "Đơn đã cọc sẽ chuyển sang chờ hoàn cọc."
                                                        : "Đơn sẽ chuyển sang trạng thái đã hủy."}
                                                    onConfirm={async () => {
                                                        await updateReservationStatus(item._id, "cancelled")
                                                        reload()
                                                    }}
                                                />
                                            )}

                                            {canDelete && (
                                                <Confirm
                                                    trigger={
                                                        <Button variant="ghost" size="icon" aria-label="Xóa đơn" title="Xóa đơn">
                                                            <Trash2 className="size-4 text-red-600" />
                                                        </Button>
                                                    }
                                                    title="Xóa đơn đặt trước?"
                                                    description={`Đơn của ${item.fullName} sẽ bị xóa và không thể khôi phục.`}
                                                    onConfirm={() => handleDelete(item._id)}
                                                />
                                            )}
                                        </div>
                                    </TableCell>
                                </TableRow>
                            )
                        })}
                    </TableBody>
                </Table>
            </div>

            {total > 1 && <PaginationAdmin totalPage={total} currentPage={page} />}
        </section>
    )
}

export default ReservationManager