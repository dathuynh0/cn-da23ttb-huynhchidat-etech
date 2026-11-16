import { Button } from "@/components/ui/button"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"
import { useUserStore } from "@/stores/useUserStore"
import { useEffect, useState } from "react"
import { toast } from "sonner"


const ChangePassword = () => {
    const [currentPassword, setCurrentPassword] = useState('')
    const [newPassword, setNewPassword] = useState('')

    const changePassword = useUserStore(s => s.changePassword)
    const { userLoading } = useUserStore()

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        if (!currentPassword || !newPassword) {
            return
        }

        if (currentPassword.length < 5 || newPassword.length < 5) {
            toast.warning('Độ dài tối thiểu của mật khẩu là 6 kí tự')
            return
        }
        await changePassword(currentPassword, newPassword)
        setCurrentPassword('')
        setNewPassword('')
    }

    useEffect(() => {
        document.title = 'Đổi mật khẩu'
    }, [])
    return (
        <section className="bg-white shadow-md p-6">
            <form onSubmit={handleSubmit} action="" className="space-y-4">
                <Field>
                    <FieldLabel>Mật khẩu hiện tại</FieldLabel>
                    <Input type="password" onChange={(e)  => setCurrentPassword(e.target.value)}/> 
                </Field>
                <Field>
                    <FieldLabel>Mật khẩu mới</FieldLabel>
                    <Input type="password" onChange={(e)  => setNewPassword(e.target.value)}/> 
                </Field>

                <Button
                    type="submit"
                    variant={'ghost'}
                    size='lg'
                    className={'bg-blue-900 text-white'}
                >
                    { userLoading ? <span className="flex items-center gap-2"><Spinner/> Đang xử lý</span> : 'Thay đổi mật khẩu'}
                </Button>
            </form>
        </section>
    )
}

export default ChangePassword