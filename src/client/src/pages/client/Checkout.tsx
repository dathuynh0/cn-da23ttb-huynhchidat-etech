import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { useEffect, useMemo, useState } from "react";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import { Banknote, CreditCard } from "lucide-react";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { cn } from "cn";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useForm } from "react-hook-form";
import { useOrderStore } from "@/stores/useOrderStore";
import { useAuthStore } from "@/stores/useAuthStore";


type Option = { code: number; name: string };

const API = "https://provinces.open-api.vn/api/v2";

const PAYMENT_METHODS: {
  value: PaymentMethod;
  label: string;
  description: string;
  icon: React.ElementType;
}[] = [
  {
    value: "vnpay",
    label: "Thanh toán qua VNPAY",
    description: "Thanh toán bằng thẻ ATM, thẻ quốc tế hoặc quét mã QR",
    icon: CreditCard,
  },
  {
    value: "cod",
    label: "Thanh toán khi nhận hàng (COD)",
    description: "Trả tiền mặt cho nhân viên giao hàng khi nhận sản phẩm",
    icon: Banknote,
  },
];

interface ItemCart {
    productId: string;
    sku: string;
    color: string;
    quantity: number
}

interface FormValue {
    userId: string | null;
    address: {
        fullName: string;
        phone: string;
        province: string;
        ward: string;
        detail: string;
    };
    items: ItemCart[];
    voucherId: string;
    paymentMethod: string;
}

const selected = JSON.parse(localStorage.getItem('selected'))

const Checkout = () => {
    const createOrder = useOrderStore(s => s.createOrder)
    const user = useAuthStore(s => s.user)
    const accessToken = useAuthStore(s => s.accessToken)

    const [provinces, setProvinces] = useState<Option[]>([]);
    const [wards, setWards] = useState<Option[]>([]);
    const [addressMode, setAddressMode] = useState('address-new')

    const { register, handleSubmit, setValue, getValues, watch, reset } = useForm<FormValue>({
        defaultValues: {
            userId: user?._id || null,
            address: { fullName: "", phone: "", province: "", ward: "", detail: "" },
            items: selected?.map(({ productId, sku, color, quantity }) => ({
                productId,
                sku,
                color,
                quantity,
            })),
            voucherId: "",
            paymentMethod: "cod",
        },
    });

    // Tên tỉnh đang chọn -> tìm mã tỉnh để gọi API xã
    const provinceName = watch("address.province");
    const provinceCode = provinces.find((p) => p.name === provinceName)?.code;
    const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cod");

    useEffect(() => {
        fetch(`${API}/p/`)
            .then((res) => res.json())
            .then(setProvinces)
            .catch(console.error);
        
        document.title = 'Đặt hàng'
    }, []);

    useEffect(() => {
        setWards([]);
        if (!provinceCode) return;

        let ignore = false;
        fetch(`${API}/p/${provinceCode}?depth=2`)
            .then((res) => res.json())
            .then((data) => {
            if (!ignore) setWards(data.wards ?? []);
            })
            .catch(console.error);

        return () => {
            ignore = true;
        };
    }, [provinceCode]);

    useEffect(() => {
        if (addressMode !== "address-default" || wards.length === 0) return
        if (!user?.address?.ward) return

        setValue("address.ward", user.address.ward)
    }, [wards, addressMode]);
    
    const formatVND = (n: number) =>
        Number(n).toLocaleString('vi-VN')
    const total = selected?.reduce((sum, i) => sum + i.price * i.quantity, 0)

    const emptyAddress = { fullName: "", phone: "", province: "", ward: "", detail: "" }

    const handleAddressModeChange = (value: string) => {
        const mode = value as "address-new" | "address-default";
        setAddressMode(mode);

        if (mode === "address-new") {
            reset({
                ...getValues(),
                address: emptyAddress,
            })
        }
        if (mode === 'address-default') {
            reset({
                ...getValues(),
                address: {
                    fullName: user?.fullName,
                    phone: user?.phone,
                    province: user?.address?.province,
                    ward: user?.address?.ward,
                    detail: user?.address?.detail
                }
            })
        }
    }

    const onSubmit = (data: FormValue) => {
        const { userId, address, items, voucherId, paymentMethod } = data

        const success = createOrder(userId, address, items, voucherId, paymentMethod)
        if (!success) return

        if (!accessToken) {
            const cartLocal: ItemCart[] = JSON.parse(localStorage.getItem('cart') ?? '[]')

            // Giữ lại những món KHÔNG nằm trong đơn vừa đặt
            const remaining = cartLocal.filter(
                c => !items.some(i => i.sku === c.sku && i.color === c.color)
            )

            localStorage.setItem('cart', JSON.stringify(remaining))
            // const order = JSON.parse(localStorage.getItem('order') ?? '[]')
            // order.push({
            //     address: address,
            //     items: items,
            //     voucher: voucherId,
            //     paymentMethod: paymentMethod
            // })
            // localStorage.setItem('order', order)
        }

        localStorage.removeItem('selected')
        window.location.href = '/order-success'
    }

    return (
        <section className="max-w-[1250px] mx-auto space-y-6 p-4">
            <Breadcrumb>
                <BreadcrumbList>
                    <BreadcrumbItem>
                        <BreadcrumbLink href="/">
                            Trang chủ
                        </BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator/>
                    <BreadcrumbItem>
                        <BreadcrumbLink href="/carts">
                            Giỏ hàng của bạn
                        </BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator/>
                    <BreadcrumbPage>
                        Đặt hàng
                    </BreadcrumbPage>
                </BreadcrumbList>
            </Breadcrumb>

            <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 lg:grid-cols-10 gap-4 items-start">
                <div className="bg-white shadow-md lg:col-span-6 p-4 rounded-lg space-y-4">
                    <h2 className="text-lg font-bold">Thông tin nhận hàng</h2>

                    <RadioGroup value={addressMode} onValueChange={handleAddressModeChange}>
                        <div className="flex items-center gap-3">
                            <RadioGroupItem value="address-new" id="address-new" />
                            <Label htmlFor="address-new">Địa chỉ khác</Label>
                        </div>
                        <div className="flex items-center gap-3">
                            <RadioGroupItem value="address-default" id="address-default" disabled={!user?.address}/>
                            <Label htmlFor="address-default">Địa chỉ mặc định</Label>
                        </div>
                    </RadioGroup>

                    <div className="flex items-center gap-4">
                        <Field>
                            <FieldLabel>Họ và tên</FieldLabel>
                            <Input {...register('address.fullName')} placeholder="Vd: Nguyễn Hoàng Nam"/>
                        </Field>
                        <Field>
                            <FieldLabel>Số điện thoại</FieldLabel>
                            <Input {...register('address.phone')} type="tel" placeholder="Vd: 0337937146"/>
                        </Field>
                    </div>
                    <div className="flex items-center gap-4">
                        <Field>
                            <FieldLabel>Tỉnh / Thành phố</FieldLabel>
                            <NativeSelect
                                className="w-full"
                                {...register("address.province", {
                                    onChange: () => setValue("address.ward", ""), // đổi tỉnh thì reset xã
                                })}
                                >
                                <NativeSelectOption value="">Chọn tỉnh / thành phố</NativeSelectOption>
                                {provinces?.map((p) => (
                                    <NativeSelectOption key={p.code} value={p.name}>
                                    {p.name}
                                    </NativeSelectOption>
                                ))}
                            </NativeSelect>
                        </Field>

                        <Field>
                            <FieldLabel>Xã / Phường</FieldLabel>
                            <NativeSelect
                                className="w-full"
                                {...register("address.ward")}
                                disabled={!provinceCode}
                                >
                                <NativeSelectOption value="">
                                    {provinceCode ? "- Chọn xã / phường -" : "Vui lòng chọn tỉnh trước"}
                                </NativeSelectOption>
                                {wards?.map((w) => (
                                    <NativeSelectOption key={w.code} value={w.name}>
                                    {w.name}
                                    </NativeSelectOption>
                                ))}
                            </NativeSelect>
                        </Field>
                        </div>
                    <Field>
                        <FieldLabel>Địa chỉ cụ thể</FieldLabel>
                        <Input {...register('address.detail')} placeholder="Vd: 123 Phạm Ngũ Lão, Phường 1"/>
                    </Field>

                    <div className="space-y-4">
                        <h2 className="font-semibold">Phương thức thanh toán</h2>

                        <RadioGroup
                            value={paymentMethod}
                            onValueChange={(v) => {
                                setPaymentMethod(v as PaymentMethod);
                                setValue("paymentMethod", v);
                            }}
                        >
                            {PAYMENT_METHODS.map(({ value, label, description, icon: Icon }) => (
                                <Label
                                    key={value}
                                    htmlFor={value}
                                    className={cn(
                                    "flex items-center gap-3 rounded-lg border p-2 cursor-pointer transition-colors",
                                    paymentMethod === value
                                        && "bg-blue-50"
                                    )}
                                >
                                    <RadioGroupItem id={value} value={value} />
                                    <Icon className="size-6 shrink-0 text-muted-foreground" />
                                    <div className="flex-1">
                                        <p className="font-medium">{label}</p>
                                        <p className="text-sm text-muted-foreground">{description}</p>
                                    </div>
                                </Label>
                            ))}
                        </RadioGroup>
                    </div>
                </div>

                <div className="bg-white shadow-md lg:col-span-4 p-4 rounded-lg space-y-4">
                    <h2 className="font-bold">Tóm tắt đơn hàng</h2>
                    {
                        selected?.map(item => {
                            return (
                                <Card className="">
                                    <CardContent className="flex flex-row items-center gap-4">
                                        <img
                                            src={item.image?.url}
                                            alt={item.name}
                                            className="size-20 shrink-0 object-cover"
                                        />

                                        <div className="flex-1 min-w-0 space-y-1">
                                            <p className="font-medium truncate">{item.name}</p>
                                            <p className="text-xs text-muted-foreground">Mã sản phẩm: {item.sku}</p>
                                            <p className="text-xs text-muted-foreground">Màu: {item.color}</p>
                                            <p className="text-sm">
                                            {formatVND(item.price)}đ <span className="text-muted-foreground">x {item.quantity}</span>
                                            </p>
                                        </div>

                                        <p className="font-semibold text-red-600 whitespace-nowrap">
                                            {formatVND(item.price * item.quantity)}đ
                                        </p>
                                    </CardContent>
                                </Card>
                            )
                        })
                    }
                    <div className="flex items-center justify-between border-t pt-3">
                        <div>
                            <p className="font-semibold">Tổng thanh toán</p>
                            <p className="text-xs text-muted-foreground">
                                (Chưa bao gồm phí vận chuyển)
                            </p>
                        </div>
                        <span className="text-xl font-bold text-red-600">{formatVND(total)}đ</span>
                    </div>
                    <Button
                        className={'w-full bg-blue-900 text-white'}
                        size={'lg'}
                        variant={'ghost'}
                        type="submit"
                    >
                        Đặt hàng
                    </Button>
                </div>
            </form>
        </section>
    )
}

export default Checkout