import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { useLocation, useNavigate } from "react-router-dom"

interface LoginRequiredDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
}

const LoginRequiredDialog = ({ open, onOpenChange }: LoginRequiredDialogProps) => {
    const navigate = useNavigate()
    const location = useLocation()

    return (
        <AlertDialog open={open} onOpenChange={onOpenChange}>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle className="font-bold">Bạn chưa đăng nhập</AlertDialogTitle>
                    <AlertDialogDescription>
                        Vui lòng đăng nhập để thực hiện thao tác này.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel>Để sau</AlertDialogCancel>
                    <AlertDialogAction
                        variant={'ghost'}
                        className={'bg-blue-800 text-white'}
                        onClick={() =>
                            navigate("/login", { state: { from: location.pathname } })
                        }
                    >
                        Đăng nhập
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    )
}

export default LoginRequiredDialog