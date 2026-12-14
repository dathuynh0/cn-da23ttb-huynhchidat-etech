import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useAuthStore } from "@/stores/useAuthStore"
import { useReservation } from "@/stores/useReservationStore"
import { CircleCheck } from "lucide-react"
import { useEffect, useState } from "react"

type Errors = Partial<Record<keyof FormState, string>>

const FIELDS: {
    name: Exclude<keyof FormState, "note">
    label: string
    type?: string
    placeholder: string
}[] = [
    { name: "fullName", label: "Họ và tên *", placeholder: "Nguyễn Văn A" },
    { name: "phone", label: "Số điện thoại *", type: "tel", placeholder: "0901234567" },
    { name: "email", label: "Email *", type: "email", placeholder: "email@example.com" },
    { name: "productName", label: "Điện thoại cần đặt *", placeholder: "Ví dụ: iPhone 17 Pro" },
    { name: "storage", label: "Dung lượng", placeholder: "Ví dụ: 256GB" },
    { name: "color", label: "Màu sắc", placeholder: "Ví dụ: Đen" },
]

const validate = (form: FormState): Errors => {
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

const ReservePage = () => {
    const user = useAuthStore(s => s.user)

    const createReservation = useReservation(s => s.createReservation)
    const initialForm = {
        fullName: user ? user.fullName : "",
        email: user ? user.email : "",
        phone: user ? user.phone : "",
        productName: "",
        storage: "",
        color: "",
        note: "",
    }

    useEffect(() => {
        document.title = 'ETech - Đặt trước'
    }, [])

    const [form, setForm] = useState(initialForm)
    const [errors, setErrors] = useState<Errors>({})
    const [submitError, setSubmitError] = useState("")
    const [done, setDone] = useState(false)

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
        const { fullName, phone, email, productName, storage, color, note } = form
        try {
            createReservation(fullName, phone, email, productName, storage, color, note)
            setDone(true)
        } catch {
            setSubmitError("Chưa gửi được đăng ký, vui lòng thử lại")
        }
    }

    if (done) {
        return (
            <section className="mx-auto max-w-md px-4 py-16 text-center space-y-4">
                <CircleCheck className="mx-auto size-16 text-green-600" />
                <h1 className="mt-4 text-2xl font-bold">Đăng ký đặt trước thành công</h1>
                <p className="mt-2 text-muted-foreground">
                    ETech sẽ liên hệ với bạn qua số {form.phone} về sản phẩm {form.productName}.
                </p>
                <a href="/" className="text-muted-foreground hover:underline">Trở về trang chủ</a>
            </section>
        )
    }

    return (
        <div className="flex min-h-screen w-full items-center justify-center px-4 py-8">
            <Card className="mx-auto max-w-xl px-4 py-8">
                <CardHeader>
                    <CardTitle className="text-xl font-bold md:text-3xl">Đăng ký đặt trước sản phẩm</CardTitle>
                    <CardDescription className="mt-1 text-muted-foreground">
                        Để lại thông tin, ETech sẽ liên hệ tư vấn và xác nhận với bạn.
                    </CardDescription>
                </CardHeader>

                <CardContent>
                    <form noValidate onSubmit={handleSubmit} className="rounded-xl border p-5">
                        <div className="grid gap-4 sm:grid-cols-2">
                            {FIELDS.map(({ name, label, type, placeholder }) => (
                                <div key={name} className="space-y-1.5">
                                    <Label htmlFor={name}>{label}</Label>
                                    <Input
                                        id={name}
                                        name={name}
                                        type={type}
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
                                    placeholder="Thời gian tiện nghe máy, yêu cầu khác..."
                                    value={form.note}
                                    onChange={handleChange}
                                />
                            </div>
                        </div>

                        {submitError && <p className="mt-4 text-sm text-red-600">{submitError}</p>}

                        <Button
                            type="submit"
                            className="mt-5 h-12 w-full bg-blue-600 text-base text-white hover:bg-blue-700"
                        >
                            Gửi đăng ký
                        </Button>
                    </form>
                </CardContent>
            </Card>
        </div>
    )
}

export default ReservePage