import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { useEffect, useState } from "react";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import { Banknote, CreditCard, Ticket, X } from "lucide-react";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { cn } from "cn";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useForm } from "react-hook-form";
import { useOrderStore } from "@/stores/useOrderStore";
import { useAuthStore } from "@/stores/useAuthStore";
import { useVoucherStore } from "@/stores/useVoucherStore";
import ShipCod from '../../assets/shipcod.jpg'
import VNPay from '../../assets/vnpay-icon.png'
import QRCode from '../../assets/qrcode.svg'
import type { QrOrder } from "@/types/other";
import { useNavigate } from "react-router-dom";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";
import { orderService } from "@/services/orderService";


type Option = { code: number; name: string };

const API = "https://provinces.open-api.vn/api/v2";

const PAYMENT_METHODS: {
  value: PaymentMethod;
  label: string;
  description: string;
  icon: string;
}[] = [
  {
    value: "cod",
    label: "Thanh toán khi nhận hàng (COD)",
    description: "Trả tiền mặt cho nhân viên giao hàng khi nhận sản phẩm",
    icon: ShipCod,
  },
  {
    value: "qrcode",
    label: "TK Online: Chuyển khoản qua ngân hàng - MBank",
    description: "Quét mã QR chuyển khoản",
    icon: QRCode,
  },
  {
    value: "vnpay",
    label: "Thanh toán qua VNPAY",
    description: "Thanh toán bằng thẻ ATM, thẻ quốc tế hoặc quét mã QR",
    icon: VNPay,
  }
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

interface Voucher {
    _id: string;
    code: string;
    name: string;
    description: string;
    disCountType: "fixed" | "percent";
    discountValue: number;
    minOrderValue: number;
    startDate: string;
    endDate: string;
    totalQuantity: number;
    remainingQuantity: number;
    status: "active" | "inactive";
}

const getVoucherIssue = (v: Voucher, total: number): string | null => {
    const now = new Date();
    if (v.status !== "active") return "Mã không còn hoạt động";
    if (new Date(v.startDate) > now) return "Chưa đến thời gian áp dụng";
    if (new Date(v.endDate) < now) return "Mã đã hết hạn";
    if (v.remainingQuantity <= 0) return "Mã đã hết lượt sử dụng";
    if (total < v.minOrderValue)
        return `Cần mua thêm ${(v.minOrderValue - total).toLocaleString("vi-VN")}đ để áp dụng`;
    return null;
};

const calcDiscount = (v: Voucher | null, total: number) => {
    if (!v) return 0;
    const value =
        v.disCountType === "percent" ? (total * v.discountValue) / 100 : v.discountValue;
    return Math.min(value, total);
};

const selected = JSON.parse(localStorage.getItem('selected'))

const removeFromLocalCart = (items: { sku: string; color: string }[]) => {
    const cartLocal: ItemCart[] = JSON.parse(localStorage.getItem('cart') ?? '[]')
    const remaining = cartLocal.filter(
        c => !items.some(i => i.sku === c.sku && i.color === c.color)
    )
    localStorage.setItem('cart', JSON.stringify(remaining))
    localStorage.removeItem('selected')
}

const Checkout = () => {
    const navigate = useNavigate()
    const createOrder = useOrderStore(s => s.createOrder)
    const user = useAuthStore(s => s.user)
    const accessToken = useAuthStore(s => s.accessToken)

    const vouchers = useVoucherStore(s => s.vouchers)
    const getVoucher = useVoucherStore(s => s.getVoucher)

    const [provinces, setProvinces] = useState<Option[]>([]);
    const [wards, setWards] = useState<Option[]>([]);
    const [addressMode, setAddressMode] = useState('address-new')

    const [showVouchers, setShowVouchers] = useState(false);
    const [voucherCode, setVoucherCode] = useState("");
    const [voucherError, setVoucherError] = useState("");
    const [appliedVoucher, setAppliedVoucher] = useState<Voucher | null>(null);

    const [qr, setQr] = useState<QrOrder>()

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

    useEffect(() => {
        getVoucher()
    }, [])
    
    const formatVND = (n: number) =>
        Number(n).toLocaleString('vi-VN')
    const total: number = selected?.reduce((sum, i) => sum + i.price * i.quantity, 0) ?? 0

    // ===== Logic mã giảm giá =====
    const applyVoucher = (v: Voucher) => {
        const issue = getVoucherIssue(v, total);
        if (issue) {
            setVoucherError(issue);
            return;
        }
        setAppliedVoucher(v);
        setVoucherCode(v.code);
        setVoucherError("");
        setValue("voucherId", v._id);
        setShowVouchers(false);
    };

    const applyByCode = () => {
        const v = (vouchers ?? []).find(
            (x: Voucher) => x.code.toLowerCase() === voucherCode.trim().toLowerCase()
        );
        if (!v) {
            setVoucherError("Mã giảm giá không tồn tại");
            return;
        }
        applyVoucher(v);
    };

    const removeVoucher = () => {
        setAppliedVoucher(null);
        setVoucherCode("");
        setVoucherError("");
        setValue("voucherId", "");
    };

    const discount = calcDiscount(appliedVoucher, total);
    const finalTotal = total - discount;

    useEffect(() => {
        if (appliedVoucher && getVoucherIssue(appliedVoucher, total)) removeVoucher();
    }, [total]);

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

    useEffect(() => {
        if (!qr) return
        const timer = setInterval(async () => {
            try {
                const { paymentStatus } = await orderService.getOrderStatus(qr.orderId)
                if (paymentStatus === 'paid') {
                    clearInterval(timer)
                    toast.success('Thanh toán thành công')
                    navigate('/order-success', { replace: true })
                }
            } catch (error) {
                console.error(error)
            }
        }, 3000)
        return () => clearInterval(timer)
    }, [qr, navigate])

    const onSubmit = async (data: FormValue) => {
        const { userId, address, items, voucherId, paymentMethod } = data

        const result = await createOrder(userId, address, items, voucherId, paymentMethod)
        if (!result) return // lỗi, hoặc đang chuyển sang VNPay

        if (typeof result === 'object') {
            setQr(result) // chỉ mở QR, CHƯA xóa giỏ
            return
        }

        // COD thành công
        if (!accessToken) removeFromLocalCart(items)
        else localStorage.removeItem('selected')
        navigate('/order-success', { replace: true })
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
                            <Input {...register('address.fullName')} placeholder="Vd: Nguyễn Hoàng Nam" disabled={addressMode === 'address-default'}/>
                        </Field>
                        <Field>
                            <FieldLabel>Số điện thoại</FieldLabel>
                            <Input {...register('address.phone')} type="tel" placeholder="Vd: 0337937146" disabled={addressMode === 'address-default'}/>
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
                                disabled={addressMode === 'address-default'}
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
                                disabled={!provinceCode || addressMode === 'address-default'}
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
                        <Input {...register('address.detail')} placeholder="Vd: 123 Phạm Ngũ Lão, Phường 1" disabled={addressMode === 'address-default'}/>
                    </Field>

                    <div className="space-y-2 rounded-md border p-3">
                        <h2 className="font-semibold">Phương thức thanh toán</h2>

                        <RadioGroup
                            value={paymentMethod}
                            onValueChange={(v) => {
                                setPaymentMethod(v as PaymentMethod)
                                setValue("paymentMethod", v)
                            }}
                            className="gap-1"
                        >
                            {PAYMENT_METHODS.map(({ value, label, description, icon }) => (
                                <Label
                                    key={value}
                                    htmlFor={value}
                                    className={cn(
                                        "flex cursor-pointer items-center gap-3 border-b p-2 transition-all",
                                        paymentMethod === value
                                            ? "border-blue-600 bg-blue-50"
                                            : "hover:border-blue-300 hover:bg-muted/40"
                                    )}
                                >
                                    <RadioGroupItem id={value} value={value} className="shrink-0" />

                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md p-1">
                                        <img src={icon} alt={label} className="h-full w-full object-contain" />
                                    </div>

                                    <div className="min-w-0 flex-1">
                                        <p className="font-semibold leading-tight">{label}</p>
                                        <p className="text-sm font-normal leading-snug text-muted-foreground">
                                            {description}
                                        </p>
                                    </div>
                                </Label>
                            ))}
                        </RadioGroup>
                    </div>
                </div>

                <div className="bg-white shadow-md lg:col-span-4 p-4 rounded-lg space-y-4">
                    {/* ===== Mã giảm giá ===== */}
                    <div className="space-y-3">
                        <h2 className="font-bold">Mã giảm giá</h2>

                        <div className="flex gap-2">
                            <Input
                                placeholder="Nhập mã giảm giá"
                                value={voucherCode}
                                onChange={(e) => {
                                    setVoucherCode(e.target.value);
                                    setVoucherError("");
                                }}
                                disabled={!!appliedVoucher}
                            />
                            {appliedVoucher ? (
                                <Button type="button" variant="outline" onClick={removeVoucher}>
                                    <X className="size-4" />
                                </Button>
                            ) : (
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={applyByCode}
                                    disabled={!voucherCode.trim()}
                                >
                                    Áp dụng
                                </Button>
                            )}
                        </div>

                        {voucherError && <p className="text-sm text-red-600">{voucherError}</p>}
                        {appliedVoucher && (
                            <p className="text-sm text-green-600">
                                Đã áp dụng mã {appliedVoucher.code} - giảm {formatVND(discount)}đ
                            </p>
                        )}

                        <Button
                            type="button"
                            variant="link"
                            className="px-0 text-blue-700"
                            onClick={() => setShowVouchers((s) => !s)}
                        >
                            <Ticket className="size-4 mr-1" />
                            {showVouchers ? "Ẩn mã giảm giá" : "Xem mã giảm giá"}
                        </Button>

                        {showVouchers && (
                            <div className="space-y-2 max-h-72 overflow-y-auto">
                                {(!vouchers || vouchers.length === 0) && (
                                    <p className="text-sm text-muted-foreground">Hiện chưa có mã giảm giá nào.</p>
                                )}
                                {[...(vouchers ?? [])]
                                    // mã dùng được lên trước
                                    .sort(
                                        (a: Voucher, b: Voucher) =>
                                            Number(!!getVoucherIssue(a, total)) - Number(!!getVoucherIssue(b, total))
                                    )
                                    .map((v: Voucher) => {
                                        const issue = getVoucherIssue(v, total);
                                        const isApplied = appliedVoucher?._id === v._id;
                                        return (
                                            <div
                                                key={v._id}
                                                className={cn(
                                                    "border rounded-lg p-3 flex items-start gap-3",
                                                    issue && "opacity-60 bg-muted",
                                                    isApplied && "border-blue-600 bg-blue-50"
                                                )}
                                            >
                                                <Ticket className="size-6 shrink-0 text-blue-700 mt-1" />
                                                <div className="flex-1 min-w-0 space-y-1">
                                                    <p className="font-semibold">{v.name}</p>
                                                    <p className="text-xs font-mono text-blue-700">{v.code}</p>
                                                    <p className="text-sm text-muted-foreground">{v.description}</p>
                                                    <p className="text-xs text-muted-foreground">
                                                        HSD: {new Date(v.endDate).toLocaleDateString("vi-VN")} · Còn {v.remainingQuantity} lượt
                                                    </p>
                                                    {issue && <p className="text-xs text-red-600">{issue}</p>}
                                                </div>
                                                <Button
                                                    type="button"
                                                    size="sm"
                                                    disabled={!!issue || isApplied}
                                                    onClick={() => applyVoucher(v)}
                                                >
                                                    {isApplied ? "Đã chọn" : "Áp dụng"}
                                                </Button>
                                            </div>
                                        );
                                    })}
                            </div>
                        )}
                    </div>

                    <h2 className="font-bold">Tóm tắt đơn hàng</h2>
                    {
                        selected?.map(item => {
                            return (
                                <Card key={`${item.sku}-${item.color}`} className="">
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

                    <div className="space-y-2 border-t pt-3">
                        <div className="flex items-center justify-between text-sm">
                            <p>Tạm tính</p>
                            <span>{formatVND(total)}đ</span>
                        </div>
                        {discount > 0 && (
                            <div className="flex items-center justify-between text-sm text-green-600">
                                <p>Giảm giá ({appliedVoucher?.code})</p>
                                <span>-{formatVND(discount)}đ</span>
                            </div>
                        )}
                        <div className="flex items-center justify-between">
                            <p className="font-semibold">Tổng thanh toán</p>
                            <span className="text-xl font-bold text-red-600">{formatVND(finalTotal)}đ</span>
                        </div>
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
            <Dialog open={!!qr} onOpenChange={(open) => !open && setQr(null)}>
                <DialogContent className="max-w-sm text-center">
                    <DialogHeader>
                        <DialogTitle>Quét mã để thanh toán</DialogTitle>
                    </DialogHeader>
                    <img src={qr?.qrUrl} alt="Mã QR" className="mx-auto w-72" />
                    <p className="font-bold text-red-600">Tổng tiền: {qr?.amount.toLocaleString('vi-VN')}đ</p>
                    <p className="text-sm">Nội dung: Thanh toan don hang {qr?.orderCode}</p>
                </DialogContent>
            </Dialog>
        </section>
    )
}

export default Checkout