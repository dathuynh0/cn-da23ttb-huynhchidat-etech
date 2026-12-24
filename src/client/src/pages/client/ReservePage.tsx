import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import api from "@/lib/axios"
import { useAuthStore } from "@/stores/useAuthStore"
import { useReservation } from "@/stores/useReservationStore"
import type { Reservation, ReservationInput } from "@/types/other"
import { isAxiosError } from "axios"
import { CircleCheck } from "lucide-react"
import { useEffect, useState, type ChangeEvent, type FormEvent } from "react"
import { useNavigate } from "react-router-dom"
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

const currency = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' })

const FIELDS: {
    name: Exclude<keyof ReservationInput, "note">
    label: string
    type?: string
    placeholder: string
    maxLength?: number
}[] = [
    { name: "fullName", label: "Họ và tên *", placeholder: "Nguyễn Văn A", maxLength: 100 },
    { name: "phone", label: "Số điện thoại *", type: "tel", placeholder: "0901234567", maxLength: 10 },
    { name: "email", label: "Email *", type: "email", placeholder: "email@example.com" },
    { name: "productName", label: "Điện thoại cần đặt *", placeholder: "Ví dụ: iPhone 17 Pro", maxLength: 200 },
    { name: "storage", label: "Dung lượng", placeholder: "Ví dụ: 256GB", maxLength: 50 },
    { name: "color", label: "Màu sắc", placeholder: "Ví dụ: Đen", maxLength: 50 },
]

const validate = (form: ReservationInput): Errors => {
    const errors: Errors = {}
    if (!form.fullName.trim()) errors.fullName = "Vui lòng nhập họ và tên"
    if (!/^0\d{9}$/.test(form.phone.trim()))
        errors.phone = "Số điện thoại gồm 10 số, bắt đầu bằng 0"
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim()))
        errors.email = "Vui lòng nhập email đúng định dạng"
    if (!form.productName.trim())
        errors.productName = "Vui lòng nhập tên điện thoại bạn muốn đặt"
    return errors
}

// Màn hình quét mã, tự kiểm tra trạng thái mỗi 4 giây
const DepositScreen = ({ result }: { result: Result }) => {
    const info = result.paymentInfo
    const [paymentStatus, setPaymentStatus] = useState("unpaid")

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

    if (paymentStatus !== "unpaid") {
        const paid = paymentStatus === "paid"
        return (
            <section className="mx-auto max-w-md px-4 py-16 text-center space-y-4">
                {paid && <CircleCheck className="mx-auto size-16 text-green-600" />}
                <h1 className="text-2xl font-bold">{paid ? "Đã nhận tiền cọc" : "Đơn cần được kiểm tra"}</h1>
                <p className="text-muted-foreground">ETech sẽ liên hệ qua số {result.phone}. Mã đơn: {result.code}</p>
                <a href="/" className="inline-block text-muted-foreground hover:underline">Trở về trang chủ</a>
            </section>
        )
    }

    // Server chưa trả paymentInfo: báo rõ thay vì trắng trang
    if (!info) {
        return (
            <p role="alert" className="mx-auto max-w-md px-4 py-16 text-center text-red-600">
                Đã tạo đơn {result.code} nhưng máy chủ chưa trả về mã QR (thiếu paymentInfo).
            </p>
        )
    }

    const rows = [
        ["Số tiền", currency.format(info.amount)],
        ["Ngân hàng", info.bank],
        ["Số tài khoản", info.account],
        ["Chủ tài khoản", info.holder],
        ["Nội dung", info.content],
    ]

    return (
        <section className="mx-auto max-w-md px-4 py-10 text-center space-y-4">
            <h1 className="text-2xl font-bold">Quét mã để đặt cọc</h1>
            <img src={info.qrUrl} alt="Mã QR chuyển khoản tiền cọc" className="mx-auto w-64 rounded-lg border" />
            <dl className="divide-y rounded-lg border text-left text-sm">
                {rows.map(([label, value]) => (
                    <div key={label} className="flex justify-between gap-4 px-4 py-3">
                        <dt className="text-muted-foreground">{label}</dt>
                        <dd className="font-semibold text-right">{value}</dd>
                    </div>
                ))}
            </dl>
            <p role="status" className="text-sm text-muted-foreground">Đang chờ thanh toán...</p>
        </section>
    )
}

const ReservePage = () => {
    const user = useAuthStore(s => s.user)
    const createReservation = useReservation(s => s.createReservation)

    const [form, setForm] = useState<ReservationInput>({
        fullName: user?.fullName ?? "",
        email: user?.email ?? "",
        phone: user?.phone ?? "",
        productName: "",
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

    return (
        <div className="flex min-h-screen w-full items-center justify-center px-4 py-8">
            <Card className="mx-auto w-full max-w-xl px-4 py-8">
                <CardHeader>
                    <CardTitle className="text-xl font-bold md:text-3xl">Đăng ký đặt trước sản phẩm</CardTitle>
                    <CardDescription className="mt-1 text-muted-foreground">
                        Gửi thông tin, sau đó chuyển khoản tiền cọc trong 24 giờ để giữ đơn.
                    </CardDescription>
                </CardHeader>

                <CardContent>
                    <form noValidate onSubmit={handleSubmit} className="rounded-xl border p-5">
                        <div className="grid gap-4 sm:grid-cols-2">
                            {FIELDS.map(({ name, label, type, placeholder, maxLength }) => (
                                <div key={name} className="space-y-1.5">
                                    <Label htmlFor={name}>{label}</Label>
                                    <Input
                                        id={name}
                                        name={name}
                                        type={type}
                                        maxLength={maxLength}
                                        placeholder={placeholder}
                                        value={form[name]}
                                        onChange={handleChange}
                                        aria-invalid={!!errors[name]}
                                    />
                                    {errors[name] && <p className="text-sm text-red-600">{errors[name]}</p>}
                                </div>
                            ))}
                            <div className="space-y-1.5 sm:col-span-2">
                                <Label htmlFor="note">Ghi chú</Label>
                                <Textarea
                                    id="note"
                                    name="note"
                                    maxLength={500}
                                    placeholder="Thời gian tiện nghe máy, yêu cầu khác..."
                                    value={form.note}
                                    onChange={handleChange}
                                />
                            </div>
                        </div>

                        {submitError && <p role="alert" className="mt-4 text-sm text-red-600">{submitError}</p>}

                        <Button
                            type="submit"
                            disabled={submitting}
                            className="mt-5 h-12 w-full bg-blue-600 text-base text-white hover:bg-blue-700"
                        >
                            {submitting ? "Đang gửi..." : "Gửi đăng ký"}
                        </Button>
                    </form>
                </CardContent>
            </Card>
        </div>
    )
}

export default ReservePage