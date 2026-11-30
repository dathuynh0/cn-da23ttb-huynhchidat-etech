import { useEffect, useRef, useState } from "react"
import { Search, X } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"

interface SearchUIProps {
    onClose: () => void;
}

const SearchUI = ({ onClose }: SearchUIProps) => {
    const [keyword, setKeyword] = useState("")
    const inputRef = useRef<HTMLInputElement>(null)

    useEffect(() => {
        inputRef.current?.focus()
    }, [])

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") onClose()
        }
        document.addEventListener("keydown", handleKeyDown)
        const prevOverflow = document.body.style.overflow
        document.body.style.overflow = "hidden"

        return () => {
            document.removeEventListener("keydown", handleKeyDown)
            document.body.style.overflow = prevOverflow
        }
    }, [onClose])

    const handleSearch = (value: string) => {
        const q = value.trim()
        if (!q) return

        window.location.href=`/collections?search=${encodeURIComponent(q)}`
        onClose()
    }

    return (
        <section
            className="inset-0 z-50 h-screen bg-black/20"
            onClick={onClose}
            role="dialog"
            aria-modal="true"
            aria-label="Tìm kiếm sản phẩm"
        >
            <div
                className="w-full"
                onClick={e => e.stopPropagation()}
            >
                <form
                    className="mx-auto flex max-w-3xl items-center gap-2 px-4 py-4"
                    onSubmit={e => {
                        e.preventDefault()
                        handleSearch(keyword)
                    }}
                >
                    <div className="relative flex-1">
                        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                            ref={inputRef}
                            value={keyword}
                            onChange={e => setKeyword(e.target.value)}
                            placeholder="Bạn muốn tìm sản phẩm gì?"
                            className="h-11 bg-background/70 pl-9 pr-10 text-base"
                        />
                        {keyword && (
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="absolute right-1 top-1/2 h-8 w-8 -translate-y-1/2 text-muted-foreground"
                                onClick={() => {
                                    setKeyword("")
                                    inputRef.current?.focus()
                                }}
                                aria-label="Xóa nội dung"
                            >
                                <X className="h-4 w-4" />
                            </Button>
                        )}
                    </div>

                    <Button type="submit" className="h-11">
                        Tìm kiếm
                    </Button>
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-11 w-11"
                        onClick={onClose}
                        title="Đóng"
                        aria-label="Đóng"
                    >
                        <X className="h-5 w-5" />
                    </Button>
                </form>
            </div>
        </section>
    )
}

export default SearchUI