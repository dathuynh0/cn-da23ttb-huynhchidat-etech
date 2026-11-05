import { Link } from "react-router-dom"
import { Mail, MapPin, Phone, Clock } from "lucide-react"
import { FaFacebook, FaInstagram, FaYoutube } from 'react-icons/fa'
import { Button } from "../ui/button"
import { Input } from "../ui/input"

type FooterLink = { label: string; to: string }

const policyLinks: FooterLink[] = [
    { label: "Chính sách bảo hành", to: "/#" },
    { label: "Chính sách đổi trả", to: "/#" },
    { label: "Chính sách vận chuyển", to: "/#" },
    { label: "Chính sách bảo mật", to: "/#" },
    { label: "Điều khoản sử dụng", to: "/#" },
]

const supportLinks: FooterLink[] = [
    { label: "Hướng dẫn mua hàng", to: "/#" },
    { label: "Hướng dẫn thanh toán", to: "/#" },
    { label: "Tra cứu đơn hàng", to: "/#" },
    { label: "Câu hỏi thường gặp", to: "/#" },
    { label: "Tin tức công nghệ", to: "/news" },
]

const socials = [
    { icon: FaFacebook, label: "Facebook", href: "https://facebook.com" },
    { icon: FaYoutube, label: "YouTube", href: "https://youtube.com" },
    { icon: FaInstagram, label: "Instagram", href: "https://instagram.com" },
]

const LinkList = ({ title, links }: { title: string; links: FooterLink[] }) => (
    <div>
        <h3 className="mb-4 text-base font-bold text-white">{title}</h3>
        <ul className="space-y-2 text-sm">
            {links.map(link => (
                <li key={link.label}>
                    <Link
                        to={link.to}
                        className="text-white/70 transition hover:text-white hover:underline"
                    >
                        {link.label}
                    </Link>
                </li>
            ))}
        </ul>
    </div>
)

const Footer = () => {
    return (
        <footer className="bg-blue-900 text-white/80">
            <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 py-10 sm:grid-cols-2 lg:grid-cols-4">
                {/* Giới thiệu & liên hệ */}
                <div className="space-y-4">
                    <Link to="/" className="text-2xl font-bold text-white">
                        E Tech
                    </Link>
                    <p className="text-sm text-white/70">
                        Hệ thống bán lẻ điện thoại, laptop và phụ kiện chính hãng,
                        giá tốt, giao hàng nhanh toàn quốc.
                    </p>
                    <ul className="space-y-2 text-sm">
                        <li className="flex items-start gap-2">
                            <MapPin className="mt-0.5 h-4 w-4 shrink-0" />
                            123 Đường ABC, Quận 1, TP. Hồ Chí Minh
                        </li>
                        <li className="flex items-center gap-2">
                            <Phone className="h-4 w-4 shrink-0" />
                            Hotline: <span className="font-bold text-white">1800.2099</span> (miễn phí)
                        </li>
                        <li className="flex items-center gap-2">
                            <Mail className="h-4 w-4 shrink-0" />
                            support@etech.vn
                        </li>
                    </ul>
                </div>

                <LinkList title="Chính sách" links={policyLinks} />
                <LinkList title="Hỗ trợ khách hàng" links={supportLinks} />

                {/* Đăng ký nhận tin + mạng xã hội */}
                <div className="space-y-4">
                    <h3 className="text-base font-bold text-white">Đăng ký nhận tin</h3>
                    <p className="text-sm text-white/70">
                        Nhận thông tin khuyến mãi và sản phẩm mới nhất qua email.
                    </p>
                    <form
                        className="flex gap-2"
                        onSubmit={e => {
                            e.preventDefault()
                            // TODO: gọi API đăng ký nhận tin
                        }}
                    >
                        <Input
                            type="email"
                            required
                            placeholder="Email của bạn"
                            className="border-white/20 bg-white/10 text-white placeholder:text-white/50"
                        />
                        <Button type="submit" variant="secondary">
                            Gửi
                        </Button>
                    </form>

                    <div>
                        <h4 className="mb-2 text-sm font-bold text-white">Kết nối với chúng tôi</h4>
                        <div className="flex gap-2">
                            {socials.map(({ icon: Icon, label, href }) => (
                                <a
                                    key={label}
                                    href={href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label={label}
                                    className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 transition hover:bg-white hover:text-blue-900"
                                >
                                    <Icon className="h-4 w-4" />
                                </a>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Bản quyền */}
            <div className="border-t border-white/10">
                <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-4 text-xs text-white/60 sm:flex-row">
                    <p>© {new Date().getFullYear()} E Tech. Bảo lưu mọi quyền.</p>
                    <p>Thiết kế và phát triển bởi E Tech Team</p>
                </div>
            </div>
        </footer>
    )
}

export default Footer