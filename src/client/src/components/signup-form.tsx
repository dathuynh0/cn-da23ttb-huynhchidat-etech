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

export function SignupForm({
  className,
  ...props
}: React.ComponentProps<"form">) {
  return (
    <form className={cn("flex flex-col gap-6", className)} {...props}>
      <FieldGroup>
        <div className="flex flex-col items-center gap-1 text-center">
          <h1 className="text-2xl font-bold">Đăng ký</h1>
          <p className="text-sm text-balance text-muted-foreground">
            Chào mừng bạn đến với e-tech. Hãy tiến hành đăng ký để tiếp tục mua sắm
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
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="password">Mật khẩu</FieldLabel>
          <Input
            id="password"
            type="password"
            required
            className="bg-background"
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
          />
        </Field>
        <Field>
          <Button 
            variant={`ghost`}
            size={'lg'}
            className={`bg-blue-800 text-white`}
            type="submit"
          >
            Đăng ký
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
