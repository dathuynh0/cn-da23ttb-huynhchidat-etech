import { SignupForm } from "@/components/signup-form"
import { useEffect } from "react"

export default function Register() {
    useEffect(() => {
        document.title = 'Đăng ký'
    }, [])

    return (
        <div className="min-h-svh flex items-center justify-center bg-slate-100 px-4 py-10">
            <div className="w-full max-w-[420px]">
                <SignupForm />
            </div>
        </div>
    )
}