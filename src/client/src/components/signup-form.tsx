import { cn } from "cn"

import { Button } from "@/components/ui/button"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldSeparator,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { useForm } from 'react-hook-form'
import { useAuthStore } from "@/stores/useAuthStore"
import { toast } from "sonner"
import { useNavigate } from "react-router-dom"
import { Spinner } from "./ui/spinner"

type RegisterType = {
  username: string,
  email: string,
  password: string,
  fullName: string,
  confirmPassword: string
}

export function SignupForm({
  className,
  ...props
}: React.ComponentProps<"form">) {
  const { register, handleSubmit } = useForm<RegisterType>({
    defaultValues: {
      username: '',
      email: '',
      password: '',
      fullName: '',
      confirmPassword: ''
    }
  })
  const signup = useAuthStore.getState().register
  const { loading } = useAuthStore()
  const navigate = useNavigate()

  const onSubmit = async (data : RegisterType) => {
    const { username, email, password, fullName, confirmPassword } = data

    if (password.trim() !== confirmPassword.trim()) {
      toast.error('Mật khẩu nhập lại không đúng')
      return
    }

    const success = await signup(username, email, password, fullName)
    if (success) {
      navigate('/login')
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className={cn("bg-white shadow-lg p-6 flex flex-col gap-6", className)} {...props}>
      <FieldGroup>
        <div className="flex flex-col items-center gap-1 text-center">
          <h1 className="text-2xl font-bold">Đăng ký</h1>
          <p className="text-sm text-balance text-muted-foreground">
            Hãy tiến hành đăng ký để tiếp tục trải nghiệm mua sắm
          </p>
        </div>
        <Field>
          <FieldLabel htmlFor="name">Họ và tên</FieldLabel>
          <Input
            id="name"
            type="text"
            placeholder="Nguyễn Văn A"
            required
            className="bg-background"
            {...register('fullName', { required: true })}
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="username">Tên đăng nhập</FieldLabel>
          <Input
            id="username"
            type="text"
            placeholder="nguyenvana123"
            required
            className="bg-background"
            {...register('username', { required: true })}
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="email">Email</FieldLabel>
          <Input
            id="email"
            type="email"
            placeholder="m@example.com"
            required
            className="bg-background"
            {...register('email', { required: true })}
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="password">Mật khẩu</FieldLabel>
          <Input
            id="password"
            type="password"
            required
            className="bg-background"
            {...register('password', { required: true, minLength: 6 })}
          />
          <FieldDescription>
            Mật khẩu ít nhất 6 ký tự.
          </FieldDescription>
        </Field>
        <Field>
          <FieldLabel htmlFor="confirm-password">Xác nhận mật khẩu</FieldLabel>
          <Input
            id="confirm-password"
            type="password"
            required
            className="bg-background"
            {...register('confirmPassword', { required: true, minLength: 6 })}
          />
        </Field>
        <Field>
          <Button 
            variant={`ghost`}
            size={'lg'}
            className={`bg-blue-800 text-white`}
            type="submit"
          >
            { loading ? <Spinner /> : 'Đăng ký' }
          </Button>
        </Field>
        <Field>
          <FieldDescription className="px-6 text-center">
            Bạn đã có tài khoản? <a href="/login">Đăng nhập</a>
          </FieldDescription>
        </Field>
      </FieldGroup>
    </form>
  )
}
