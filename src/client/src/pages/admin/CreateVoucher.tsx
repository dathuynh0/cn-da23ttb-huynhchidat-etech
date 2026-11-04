import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb"
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { useVoucherStore } from "@/stores/useVoucherStore";
import { useForm } from "react-hook-form";

interface Props {
    code: string;
    name: string;
    description: string;
    disCountType: string;
    discountValue: number;
    minOrderValue: number;
    startDate: Date | null;
    endDate: Date | null;
    totalQuantity: number;
}

const CreateVoucher = () => {
    const { register, handleSubmit, reset } = useForm<Props>({
        defaultValues: {
            code: '',
            name: '',
            description: '',
            disCountType: '',
            discountValue: 0,
            minOrderValue: 0,
            startDate: null,
            endDate: null,
            totalQuantity: 0
        }
    })

    const { voucherLoading, createVoucher } = useVoucherStore()

    const onSubmit = (data:Props) => {
        const {
            code,
            name,
            description,
            disCountType,
            discountValue,
            minOrderValue,
            startDate,
            endDate,
            totalQuantity
        } = data
        const success = createVoucher(
            code,
            name,
            description,
            disCountType,
            discountValue,
            minOrderValue,
            startDate,
            endDate,
            totalQuantity
        )

        if (success) {
            reset()
        }
    }

    if (voucherLoading) {
        return (
            <div className="min-h-[90%] flex items-center justify-center">
                <Spinner/> Đang xử lý...
            </div>
        )
    }

    return (
        <section className="p-4 space-y-4">
            <Breadcrumb>
                <BreadcrumbList>
                    <BreadcrumbItem>
                        <BreadcrumbLink href="/admin">
                            Quản trị
                        </BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator/>
                    <BreadcrumbItem>
                        <BreadcrumbLink href="/admin/vouchers">
                            Quản lý vouchers
                        </BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator/>
                    <BreadcrumbPage>
                        Tạo voucher
                    </BreadcrumbPage>
                </BreadcrumbList>
            </Breadcrumb>

            <h1 className="text-lg font-bold">Tạo voucher</h1>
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
                </div>
                <div  className="flex items-center gap-3">
                    <Button
                        variant={'outline'}
                        onClick={() => window.location.href='/admin/vouchers'}
                    >
                        Quay lại trang trước
                    </Button>
                    <Button
                        variant={'ghost'}
                        className={'text-white bg-blue-900'}
                        type='submit'
                    >
                        Tạo voucher
                    </Button>
                </div>
            </form>
        </section>
    )
}

export default CreateVoucher