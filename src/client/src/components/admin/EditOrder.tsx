import { motion } from "framer-motion";
import type { Order } from "@/types/other"
import { Field, FieldLabel } from "../ui/field";
import { Input } from "../ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../ui/table";
import { NativeSelect, NativeSelectOption } from "../ui/native-select";
import { useRef, useState } from "react";
import { useOrderStore } from "@/stores/useOrderStore";
import { Button } from "../ui/button";
import { Printer, Trash2, X } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { useReactToPrint } from "react-to-print";
import PrintOrder from "./PrintOrder";

interface Props {
    order: Order;
    onClose: () => void;
}


const formatVND = (n) => Number(n || 0).toLocaleString("vi-VN") + " ₫"
const EditOrder = ({ order, onClose }: Props) => {
    const { updateOrderStatus, updatePaymentStatus } = useOrderStore()
    const printRef = useRef<HTMLDivElement>(null);
    const handlePrint = useReactToPrint({
        contentRef: printRef,
        documentTitle: `Phieu-nhap-${order?.orderCode}`,
    });
    const [status, setStatus] = useState(order.status)
    const [paymentStatus, setPaymentStatus] = useState(order.paymentStatus)

    const handleUpdateOrder = (orderId: string, status: string) => {
        updateOrderStatus(orderId, status)
    }

    return (
        <motion.div
            className="fixed inset-0 z-20 flex items-center justify-center bg-black/10 p-4 cursor-pointer"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
        >
            <motion.div
                className="relative flex max-h-[85vh] w-full max-w-4xl flex-col space-y-3 overflow-y-auto rounded-lg bg-white p-4 shadow-lg"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
            >
                <div className="flex items-center justify-between">
                    <h1 className="font-bold">Chi tiết đơn hàng {order.orderCode}</h1>
                    <Button
                        variant='outline'
                        onClick={() => handlePrint()}
                    >
                        <Printer/> In hóa đơn
                    </Button>
                    <div style={{ display: 'none' }}>
                        <PrintOrder ref={printRef} data={order} formatVND={formatVND} />
                    </div>
                </div>
                <hr />
                <div className="space-y-3">
                    <div className="flex items-center gap-2">
                        <Field>
                            <FieldLabel>
                                Mã đơn hàng
                            </FieldLabel>
                            <Input value={order.orderCode} disabled/>
                        </Field>
                        <Field>
                            <FieldLabel>
                                Khách hàng
                            </FieldLabel>
                            <Input value={order.shippingAddress.fullName} disabled/>
                        </Field>
                    </div>
                    <div className="flex items-center gap-2">
                        <Field>
                            <FieldLabel>
                                Phương thức thanh toán
                            </FieldLabel>
                            <Input value={order.paymentMethod} disabled/>
                        </Field>
                        <Field>
                            <FieldLabel htmlFor="paymentStatus">
                                Trạng thái thanh toán
                            </FieldLabel>
                            <NativeSelect id="paymentStatus" value={paymentStatus} onChange={(e) => updatePaymentStatus(order._id, e.target.value)}>
                                <NativeSelectOption value="pending">Đang chờ</NativeSelectOption>
                                <NativeSelectOption value="paid">Đã thanh toán</NativeSelectOption>
                                <NativeSelectOption value="failed">Thanh toán thất bại</NativeSelectOption>
                            </NativeSelect>
                        </Field>
                    </div>
                    <div className="flex items-center gap-2">
                        <Field>
                            <FieldLabel>Trạng thái</FieldLabel>
                            <NativeSelect 
                                value={status} 
                                onChange={(e) => {
                                    setStatus(e.target.value)
                                    handleUpdateOrder(order._id, e.target.value)
                                }} 
                                disabled={order.status === 'delivered' || order.status === 'canceled'}
                            >
                                <NativeSelectOption value=''>- Trạng thái đơn -</NativeSelectOption>
                                <NativeSelectOption value='pending'>Chờ xác nhận</NativeSelectOption>
                                <NativeSelectOption value='confirmed'>Xác nhận</NativeSelectOption>
                                <NativeSelectOption value='processing'>Đang xử lý</NativeSelectOption>
                                <NativeSelectOption value='shipping'>Đang vận chuyển</NativeSelectOption>
                                <NativeSelectOption value='delivered'>Đã giao</NativeSelectOption>
                                <NativeSelectOption value='canceled'>Đã hủy</NativeSelectOption>
                            </NativeSelect>
                        </Field>
                        <Field>
                            <FieldLabel>
                                Tổng đơn
                            </FieldLabel>
                            <Input value={Number(order.finalPrice).toLocaleString('vi-VN')} disabled/>
                        </Field>
                    </div>
                </div>
                <h2 className="font-medium">Chi tiết</h2>
                <div className="overflow-y-auto border rounded-lg">
                    <Table>
                        <TableHeader>
                            <TableRow className="bg-gray-100">
                                <TableHead>
                                    Mã sản phẩm
                                </TableHead>
                                <TableHead>
                                    Tên sản phẩm
                                </TableHead>
                                <TableHead>
                                    Màu sắc
                                </TableHead>
                                <TableHead>
                                    Số lượng
                                </TableHead>
                                <TableHead>
                                    Giá mua
                                </TableHead>
                                <TableHead>
                                    Tổng tiền
                                </TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {
                                order.items.map(i => {
                                    const totalItem = i.quantity * i.price
                                    return (
                                        <TableRow
                                            key={i._id}
                                        >
                                            <TableCell>
                                                {i.sku}
                                            </TableCell>
                                            <TableCell>
                                                {i.name}
                                            </TableCell>
                                            <TableCell>
                                                {i.color}
                                            </TableCell>
                                            <TableCell>
                                                {i.quantity}
                                            </TableCell>
                                            <TableCell>
                                                {Number(i.price).toLocaleString('vi-VN')}đ
                                            </TableCell>
                                            <TableCell>
                                                {Number(totalItem).toLocaleString('vi-VN')}đ
                                            </TableCell>
                                        </TableRow>
                                    )
                                })
                            }
                        </TableBody>
                    </Table>
                </div>
                <div className="flex items-center justify-end gap-2">
                    <Button
                        variant='outline'
                        onClick={onClose}
                    >
                        Đóng
                    </Button>
                    {/* <AlertDialog>
                        <AlertDialogTrigger render={<Button variant="destructive"><Trash2/> Xóa đơn hàng </Button>} />
                        <AlertDialogContent>
                            <AlertDialogHeader>
                                <AlertDialogTitle className={'text-center'}>Bạn có chắn chắn xóa đơn hàng {order.orderCode}</AlertDialogTitle>
                                <AlertDialogDescription className={'text-center'}>
                                    Nếu xóa đơn hàng sẽ không thể nào được khôi phục. Bạn chắc chắn?
                                </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                                <AlertDialogCancel><X/> Hủy</AlertDialogCancel>
                                <AlertDialogAction 
                                    title="Xóa"
                                    onClick={() => {
                                        deleteOrder(order._id)
                                        onClose()
                                    }} 
                                    variant={'destructive'}
                                > 
                                    <Trash2/> Xóa
                                </AlertDialogAction>
                            </AlertDialogFooter>
                        </AlertDialogContent>
                    </AlertDialog> */}
                </div>
            </motion.div>
        </motion.div>
    )
}

export default EditOrder