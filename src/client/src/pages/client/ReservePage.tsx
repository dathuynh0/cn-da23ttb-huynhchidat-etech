import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import api from "@/lib/axios"
import { useAuthStore } from "@/stores/useAuthStore"
import { useReservation } from "@/stores/useReservationStore"
import type { Reservation, ReservationInput } from "@/types/other"
import { isAxiosError } from "axios"
import {
    ClipboardList, Clock, Copy, HardDrive, Headset, Loader2, Mail,
    Package, Palette, Phone, QrCode, User, type LucideIcon,
} from "lucide-react"
import { useEffect, useState, type ChangeEvent, type FormEvent } from "react"
import { useNavigate, useSearchParams } from "react-router-dom"
import { toast } from "sonner"

type Errors = Partial<Record<keyof ReservationInput, string>>

type Result = Reservation & {
    paymentInfo?: {
        qrUrl: string
        bank: string
        account: string
        holder: string
        amount: number
        content: string
    }
}

type Field = {
    name: Exclude<keyof ReservationInput, "note">
    label: string
    icon: LucideIcon
    type?: string
    placeholder: string
    maxLength?: number
    full?: boolean
}

const currency = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' })

const CONTACT_FIELDS: Field[] = [
    { name: "fullName", label: "Họ và tên *", icon: User, placeholder: "Nguyễn Văn A", maxLength: 100, full: true },
    { name: "phone", label: "Số điện thoại *", icon: Phone, type: "tel", placeholder: "0901234567", maxLength: 10 },
    { name: "email", label: "Email *", icon: Mail, type: "email", placeholder: "email@example.com" },
]

const PRODUCT_FIELDS: Field[] = [
    { name: "productName", label: "Sản phẩm cần đặt *", icon: Package, placeholder: "Ví dụ: iPhone 17 Pro", maxLength: 200, full: true },
    { name: "storage", label: "Dung lượng", icon: HardDrive, placeholder: "Ví dụ: 256GB", maxLength: 50 },
    { name: "color", label: "Màu sắc", icon: Palette, placeholder: "Ví dụ: Đen", maxLength: 50 },
]

const STEPS = [
    { icon: ClipboardList, title: "Gửi thông tin", text: "Cho ETech biết sản phẩm bạn đang tìm." },
    { icon: QrCode, title: "Chuyển khoản cọc", text: "Quét mã QR trong vòng 24 giờ để giữ đơn." },
    { icon: Headset, title: "ETech liên hệ", text: "Chúng tôi xác nhận đơn qua thông tin bạn để lại." },
]

const validate = (form: ReservationInput): Errors => {
    const errors: Errors = {}
    if (!form.fullName.trim()) errors.fullName = "Vui lòng nhập họ và tên"
    if (!/^0\d{9}$/.test(form.phone.trim()))
        errors.phone = "Số điện thoại gồm 10 số, bắt đầu bằng 0"
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim()))
        errors.email = "Vui lòng nhập email đúng định dạng"
    if (!form.productName.trim())
        errors.productName = "Vui lòng nhập tên sản phẩm bạn muốn đặt"
    return errors
}

const copyText = async (text: string) => {
    try {
        await navigator.clipboard.writeText(text)
        toast.success("Đã sao chép")
    } catch {
        toast.error("Không sao chép được, bạn vui lòng chép tay")
    }
}

// Màn hình quét mã, tự kiểm tra trạng thái mỗi 4 giây
const DepositScreen = ({ result }: { result: Result }) => {
    const info = result.paymentInfo
    const navigate = useNavigate()

    useEffect(() => {
        let finished = false
        const timer = setInterval(async () => {
            try {
                const { data } = await api.get(`/reservations/status/${result.code}`)
                if (finished || data.paymentStatus === "unpaid") return
                finished = true
                clearInterval(timer)

                if (data.paymentStatus === "paid") {
                    toast.success(`Đã nhận tiền cọc cho đơn ${result.code}`)
                } else {
                    toast.warning(`Đơn ${result.code} cần được kiểm tra, ETech sẽ liên hệ với bạn`)
                }
                navigate("/", { replace: true })
            } catch (error) {
                console.error(error)
            }
        }, 4000)

        return () => {
            finished = true
            clearInterval(timer)
        }
    }, [result.code, navigate])

    // Server chưa trả paymentInfo: báo rõ thay vì trắng trang
    if (!info) {
        return (
            <p role="alert" className="mx-auto max-w-md px-4 py-16 text-center text-red-600">
                Đã tạo đơn {result.code} nhưng máy chủ chưa trả về mã QR (thiếu paymentInfo).
            </p>
        )
    }

    // [nhãn, giá trị hiển thị, giá trị để sao chép]
    const rows: [string, string, string?][] = [
        ["Số tiền", currency.format(info.amount), String(info.amount)],
        ["Ngân hàng", info.bank],
        ["Số tài khoản", info.account, info.account],
        ["Chủ tài khoản", info.holder],
        ["Nội dung", info.content, info.content],
    ]

    return (
        <div className="min-h-screen w-full bg-gradient-to-b from-blue-50 to-white px-4 py-10">
            <Card className="mx-auto w-full max-w-3xl">
                <CardContent className="p-6 md:p-8">
                    <div className="mb-6 text-center">
                        <h1 className="text-2xl font-bold">Quét mã để đặt cọc</h1>
                        <p className="mt-1 text-sm text-muted-foreground">Mã đơn: <strong>{result.code}</strong></p>
                    </div>
                    <div className="grid items-center gap-6 md:grid-cols-2">
                        <img src={info.qrUrl} alt="Mã QR chuyển khoản tiền cọc" className="mx-auto w-64 rounded-xl border p-2" />
                        <dl className="divide-y rounded-xl border text-sm">
                            {rows.map(([label, value, copy]) => (
                                <div key={label} className="flex items-center justify-between gap-3 px-4 py-3">
                                    <dt className="text-muted-foreground">{label}</dt>
                                    <dd className="flex items-center gap-2 text-right font-semibold">
                                        {value}
                                        {copy && (
                                            <button type="button" onClick={() => copyText(copy)} aria-label={`Sao chép ${label.toLowerCase()}`} className="text-blue-600 hover:text-blue-800">
                                                <Copy className="size-4" />
                                            </button>
                                        )}
                                    </dd>
                                </div>
                            ))}
                        </dl>
                    </div>
                    <p role="status" className="mt-6 flex items-center justify-center gap-2 rounded-lg bg-blue-50 py-3 text-sm text-blue-700">
                        <Loader2 className="size-4 animate-spin" /> Đang chờ thanh toán...
                    </p>
                </CardContent>
            </Card>
        </div>
    )
}

const ReservePage = () => {
    const user = useAuthStore(s => s.user)
    const createReservation = useReservation(s => s.createReservation)
    // Chatbot mở trang bằng /reserve?product=...
    const [searchParams] = useSearchParams()

    const [form, setForm] = useState<ReservationInput>({
        fullName: user?.fullName ?? "",
        email: user?.email ?? "",
        phone: user?.phone ?? "",
        productName: searchParams.get("product")?.slice(0, 200) ?? "",
        storage: "",
        color: "",
        note: "",
    })
    const [errors, setErrors] = useState<Errors>({})
    const [submitError, setSubmitError] = useState("")
    const [submitting, setSubmitting] = useState(false)
    const [result, setResult] = useState<Result | null>(null)

    useEffect(() => {
        document.title = 'ETech - Đặt trước'
    }, [])

    const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target
        setForm((prev) => ({ ...prev, [name]: value }))
        setErrors((prev) => ({ ...prev, [name]: undefined }))
    }

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault()
        const nextErrors = validate(form)
        setErrors(nextErrors)
        if (Object.keys(nextErrors).length > 0) return
        setSubmitError("")
        setSubmitting(true)
        const { fullName, phone, email, productName, storage, color, note } = form
        try {
            const data = await createReservation(fullName, phone, email, productName, storage, color, note)
            if (!data) throw new Error("Store không trả về dữ liệu")
            setResult(data)
        } catch (error) {
            console.error(error)
            setSubmitError(
                (isAxiosError(error) && error.response?.data?.message) ||
                "Chưa gửi được đăng ký, vui lòng thử lại"
            )
        } finally {
            setSubmitting(false)
        }
    }

    if (result) return <DepositScreen result={result} />

    const renderFields = (title: string, fields: Field[]) => (
        <fieldset>
            <legend className="mb-3 text-sm font-semibold uppercase tracking-wide text-blue-600">{title}</legend>
            <div className="grid gap-4 sm:grid-cols-2">
                {fields.map(({ name, label, icon: Icon, type, placeholder, maxLength, full }) => (
                    <div key={name} className={`space-y-1.5 ${full ? "sm:col-span-2" : ""}`}>
                        <Label htmlFor={name}>{label}</Label>
                        <div className="relative">
                            <Icon className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                            <Input
                                id={name}
                                name={name}
                                type={type}
                                maxLength={maxLength}
                                placeholder={placeholder}
                                value={form[name]}
                                onChange={handleChange}
                                aria-invalid={!!errors[name]}
                                className="h-11 pl-10"
                            />
                        </div>
                        {errors[name] && <p className="text-sm text-red-600">{errors[name]}</p>}
                    </div>
                ))}
            </div>
        </fieldset>
    )

    return (
        <div className="flex min-h-screen w-full items-center justify-center bg-gradient-to-br from-blue-50 via-white to-indigo-50 px-4 py-10">
            <div className="grid w-full max-w-5xl overflow-hidden rounded-2xl border bg-white shadow-xl lg:grid-cols-5">
                <aside className="flex flex-col justify-between gap-10 bg-gradient-to-br from-blue-600 to-indigo-700 p-8 text-white lg:col-span-2">
                    <div>
                        <h1 className="text-3xl font-bold leading-tight">Đăng ký đặt trước sản phẩm</h1>
                        <p className="mt-3 text-blue-100">Chưa thấy món bạn cần? Để lại thông tin, ETech sẽ hỗ trợ bạn.</p>
                    </div>
                    <ol className="space-y-6">
                        {STEPS.map(({ icon: Icon, title, text }, index) => (
                            <li key={title} className="flex gap-4">
                                <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-white/15">
                                    <Icon className="size-5" />
                                </span>
                                <div>
                                    <p className="font-semibold">{index + 1}. {title}</p>
                                    <p className="text-sm text-blue-100">{text}</p>
                                </div>
                            </li>
                        ))}
                    </ol>
                    <p className="flex items-center gap-2 rounded-lg bg-white/10 px-4 py-3 text-sm">
                        <Clock className="size-4 shrink-0" /> Đơn được giữ khi bạn chuyển cọc trong 24 giờ.
                    </p>
                </aside>

                <form noValidate onSubmit={handleSubmit} className="space-y-6 p-6 md:p-8 lg:col-span-3">
                    {renderFields("Thông tin liên hệ", CONTACT_FIELDS)}
                    {renderFields("Sản phẩm", PRODUCT_FIELDS)}

                    <div className="space-y-1.5">
                        <Label htmlFor="note">Ghi chú</Label>
                        <Textarea
                            id="note"
                            name="note"
                            maxLength={500}
                            placeholder="Thời gian tiện nghe máy, yêu cầu khác..."
                            value={form.note}
                            onChange={handleChange}
                            className="min-h-24"
                        />
                        <p className="text-right text-xs text-muted-foreground">{(form.note ?? "").length}/500</p>
                    </div>

                    {submitError && <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">{submitError}</p>}

                    <Button
                        type="submit"
                        disabled={submitting}
                        className="h-12 w-full bg-blue-600 text-base text-white hover:bg-blue-700"
                    >
                        {submitting && <Loader2 className="mr-2 size-4 animate-spin" />}
                        {submitting ? "Đang gửi..." : "Gửi đăng ký"}
                    </Button>
                </form>
            </div>
        </div>
    )
}

export default ReservePage