import type { Voucher } from "@/types/other";
import { motion } from "framer-motion"
import { Button } from "../ui/button";
import { X } from "lucide-react";
import { useForm } from "react-hook-form";
import { Field, FieldLabel } from "../ui/field";
import { Textarea } from "../ui/textarea";
import { Input } from "../ui/input";
import { NativeSelect, NativeSelectOption } from "../ui/native-select";
import { useVoucherStore } from "@/stores/useVoucherStore";

interface Props {
    onClose: () => void;
    voucher: Voucher;
}

const pad = (n: number) => String(n).padStart(2, '0')

const toDatetimeLocal = (value?: Date): string => {
  const d = new Date(value)
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}


const EditVoucher = ({ onClose, voucher }: Props) => {
    const { updateVoucher } = useVoucherStore()
    const { register, handleSubmit } = useForm<Voucher>({
        defaultValues: {
            code: voucher.code,
            name: voucher.name,
            description: voucher.description,
            disCountType: voucher.disCountType,
            discountValue: voucher.discountValue,
            minOrderValue: voucher.minOrderValue,
            totalQuantity: voucher.totalQuantity,
            startDate: toDatetimeLocal(voucher.startDate),
            endDate: toDatetimeLocal(voucher.endDate),
            status: voucher.status
        }
    })

    const onSubmit = (data: Voucher) => {
        const {
            code,
            name,
            description,
            disCountType,
            discountValue,
            minOrderValue,
            startDate,
            endDate,
            totalQuantity,
            status
        } = data

        const success = updateVoucher(
            voucher._id,
            code,
            name,
            description,
            disCountType,
            discountValue,
            minOrderValue,
            startDate,
            endDate,
            totalQuantity,
            status
        )

        if (success) {
            onClose()
        }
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
                    <h1 className="font-bold">{voucher.name}</h1>
                    <Button
                        variant={'ghost'}
                        onClick={onClose}
                    >
                        <X/>
                    </Button>
                </div>
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div className="flex items-center gap-4">
                    <Field>
                        <FieldLabel>Mã <span className="text-red-600">*</span></FieldLabel>
                        <Input {...register('code')} placeholder="Vd: KM-CHAOTHANG11"/>
                    </Field>
                    <Field>
                        <FieldLabel>Tên voucher <span className="text-red-600">*</span></FieldLabel>
                        <Input {...register('name')} placeholder="Vd: Voucher Chào Tháng 11"/>
                    </Field>
                </div>
                <Field>
                    <FieldLabel>Mô tả <span className="text-red-600">*</span></FieldLabel>
                    <Textarea
                        {...register('description')}
                        placeholder="Giảm ngay 1.000.000đ cho đơn hàng có giá trị từ 20.000.000đ trở lên."
                    />
                </Field>
                <div className="flex items-center gap-4">
                    <Field>
                        <FieldLabel>Khuyến mãi theo <span className="text-red-600">*</span></FieldLabel>
                        <NativeSelect {...register('disCountType')}>
                            <NativeSelectOption value=''>- Chọn kiểu khuyến mãi -</NativeSelectOption>
                            <NativeSelectOption value='fixed'>Theo giá tiền</NativeSelectOption>
                            <NativeSelectOption value='percentage'>Theo phần trăm</NativeSelectOption>
                        </NativeSelect>
                    </Field>
                    <Field>
                        <FieldLabel>Số tiền giảm <span className="text-red-600">*</span></FieldLabel>
                        <Input type="number" {...register('discountValue')} placeholder="Vd: 1000000"/>
                    </Field>
                    <Field>
                        <FieldLabel>Áp dụng cho đơn tối thiểu <span className="text-red-600">*</span></FieldLabel>
                        <Input type="number" {...register('minOrderValue')} placeholder="Vd: 1000000"/>
                    </Field>
                    <Field>
                        <FieldLabel>Số lượng <span className="text-red-600">*</span></FieldLabel>
                        <Input type="number" {...register('totalQuantity')} placeholder="Vd: 100"/>
                    </Field>
                </div>
                <div className="flex items-center gap-4">
                    <Field>
                        <FieldLabel htmlFor="startDate">Ngày bắt đầu <span className="text-red-600">*</span></FieldLabel>
                        <Input id="startDate" {...register('startDate')} type="datetime-local"/>
                    </Field>
                    <Field>
                        <FieldLabel htmlFor="endDate">Ngày kết thúc <span className="text-red-600">*</span></FieldLabel>
                        <Input id="endDate" {...register('endDate')} type="datetime-local"/>
                    </Field>
                    <Field>
                        <FieldLabel htmlFor="endDate">Trạng thái</FieldLabel>
                        <NativeSelect {...register('status')}>
                            <NativeSelectOption value=''>- Chọn kiểu khuyến mãi -</NativeSelectOption>
                            <NativeSelectOption value='active'>Hoạt động</NativeSelectOption>
                            <NativeSelectOption value='inactive'>Ẩn</NativeSelectOption>
                        </NativeSelect>
                    </Field>
                </div>
                <div  className="flex items-center gap-3">
                    <Button
                        variant={'outline'}
                        onClick={onClose}
                    >
                        Thoát
                    </Button>
                    <Button
                        variant={'ghost'}
                        className={'text-white bg-blue-900'}
                        type='submit'
                    >
                        Cập nhật
                    </Button>
                </div>
            </form>
            </motion.div>
        </motion.div>
    )
}

export default EditVoucher