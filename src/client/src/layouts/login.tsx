import { LoginForm } from "@/components/login-form"
import { useEffect } from "react"

export default function Login() {
    useEffect(() => {
        document.title = 'Đăng nhập'
    }, [])

    return (
        <div className="min-h-svh flex items-center justify-center bg-slate-100 px-4">
            <div className="w-full max-w-[420px]">
                <LoginForm />
            </div>
        </div>
    )
}