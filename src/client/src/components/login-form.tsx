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

export function LoginForm({
  className,
  ...props
}: React.ComponentProps<"form">) {
  return (
    <form className={cn("flex flex-col gap-6", className)} {...props}>
      <FieldGroup>
        <div className="flex flex-col items-center gap-1 text-center">
          <h1 className="text-2xl font-bold">Đăng nhập</h1>
          <p className="text-sm text-balance text-muted-foreground">
            Chào mừng bạn quay trở lại với e-tech 👋
          </p>
        </div>
        <Field>
          <FieldLabel htmlFor="username">Tên tài khoản</FieldLabel>
          <Input id="username" type="text" placeholder="huynhvana123" required />
        </Field>
        <Field>
          <div className="flex items-center">
            <FieldLabel htmlFor="password">Mật khẩu</FieldLabel>
            <a
              href="/forgot-password"
              className="ml-auto text-sm underline-offset-4 hover:underline"
            >
              Quên mật khẩu?
            </a>
          </div>
          <Input id="password" type="password" required />
        </Field>
        <Field>
          <Button
            variant={`ghost`}
            size={'lg'}
            className={`bg-blue-800 text-white`}
            type="submit"
          >
            Đăng nhập
          </Button>
        </Field>
        <Field>
          <FieldDescription className="text-center">
            Bạn chưa có tài khoản?{" "}
            <a href="/register" className="underline underline-offset-4">
              Đăng ký ngay
            </a>
          </FieldDescription>
        </Field>
      </FieldGroup>
    </form>
  )
}
