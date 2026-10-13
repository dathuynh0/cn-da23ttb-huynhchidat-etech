import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb"
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { NativeSelectOptGroup, NativeSelectOption } from "@/components/ui/native-select";
import { Spinner } from "@/components/ui/spinner";
import { useSupplierStore } from "@/stores/useSupplierStore";
import { useForm } from "react-hook-form"

interface SupplierForm {
    name: string;
    email: string;
    phone: string;
    province: string;
    ward: string;
    detail: string;
}

const CreateSupplier = () => {
    const { register, handleSubmit, reset } = useForm<SupplierForm>({
        defaultValues: {
            name: '',
            email: '',
            phone: '',
            province: '',
            ward: '',
            detail: ''
        }
    })
    const { supplierLoading } = useSupplierStore()
    const createSupplier = useSupplierStore.getState().createSupplier

    const onSubmit = async (data: SupplierForm) => {
        const { name, email, phone, province, ward, detail } = data
        await createSupplier(name, email, phone, province, ward, detail)
        reset()
    }

    if (supplierLoading) {
        return (
            <div className="z-20 min-h-[90%] flex items-center justify-center">
                <Spinner /> Đang xử lý...
            </div>
        )
    }

    return (
        <section className="p-4">
            <Breadcrumb>
                <BreadcrumbList>
                    <BreadcrumbItem>
                        <BreadcrumbLink href="/admin">
                            Quản trị
                        </BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                        <BreadcrumbLink href="/admin/suppliers">
                            Quản lý nhà cung cấp
                        </BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                        <BreadcrumbPage>Thêm nhà cung cấp</BreadcrumbPage>
                    </BreadcrumbItem>
                </BreadcrumbList>
            </Breadcrumb>

            <h1 className="text-lg font-bold pt-4">Thêm nhà cung cấp</h1>

            <form onSubmit={handleSubmit(onSubmit)} className="py-6 space-y-3">
                <Field>
                    <FieldLabel htmlFor="supplierName">Tên nhà cung cấp<span className="text-red-600">*</span></FieldLabel>
                    <Input {...register('name')} id="supplierName" type="text" placeholder="Tên nhà cung cấp" required/>
                </Field>
                <div className="flex items-center justify-between gap-4">
                    <Field>
                        <FieldLabel htmlFor="email">Email nhà cung cấp<span className="text-red-600">*</span></FieldLabel>
                        <Input {...register('email')} type="email" id="email" placeholder="Nhập email"/>
                    </Field>
                    <Field>
                        <FieldLabel htmlFor="phone">Số điện thoại</FieldLabel>
                        <Input {...register('phone')} type="text" id="phone" placeholder="Số điện thoại"/>
                    </Field>
                </div>
                <div className="flex items-center justify-between gap-4">
                    <Field>
                        <FieldLabel htmlFor="province">Tỉnh/Thành phố<span className="text-red-600">*</span></FieldLabel>
                        <Input id="province" type="text" {...register('province')} placeholder="Vd: Vĩnh Long"/>
                    </Field>
                    <Field>
                        <FieldLabel htmlFor="ward">Xã/Phường<span className="text-red-600">*</span></FieldLabel>
                        <Input id="ward" type="text" {...register('ward')} placeholder="Vd: Trà Vinh"/>
                    </Field>
                </div>
                <Field>
                    <FieldLabel htmlFor="detail">Chi tiết<span className="text-red-600">*</span></FieldLabel>
                    <Input id="detail" type="text" {...register('detail')} placeholder="Vd: 123 Nguyễn Đáng"/>
                </Field>

                <div className="flex items-center gap-2">
                    <Button
                        variant={'ghost'}
                        type="reset"
                        className={`text-red-700 bg-red-100`}
                    >
                        Hủy
                    </Button>
                    <Button
                        variant={'ghost'}
                        type='submit'
                        className={`text-white bg-blue-900`}
                    >
                        Tạo nhà cung cấp
                    </Button>
                </div>
            </form>
        </section>
    )
}

export default CreateSupplier