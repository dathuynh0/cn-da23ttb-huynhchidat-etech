import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"
import { cn } from "@/lib/utils"
import { useSearchParams } from "react-router-dom"

interface PaginationProp {
  currentPage: number
  totalPage: number
}

const baseItem =
  "h-9 min-w-9 cursor-pointer select-none rounded-md border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 shadow-sm transition-colors hover:bg-blue-50 hover:text-blue-900"

const activeItem =
  "border-blue-900 bg-blue-900 text-white hover:bg-blue-900 hover:text-white"

const disabledItem = "pointer-events-none opacity-50"

const PaginationAdmin = ({ currentPage, totalPage }: PaginationProp) => {
  const [, setSearchParams] = useSearchParams()

  const goToPage = (p: number) => {
    if (p < 1 || p > totalPage || p === currentPage) return

    setSearchParams((prev) => {
      const next = new URLSearchParams(prev)
      next.set("page", String(p))
      return next
    })
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  const getPages = (): (number | "...")[] => {
    if (totalPage <= 5) {
      return Array.from({ length: totalPage }, (_, i) => i + 1)
    }
    if (currentPage <= 3) {
      return [1, 2, 3, 4, "...", totalPage]
    }
    if (currentPage >= totalPage - 2) {
      return [1, "...", totalPage - 3, totalPage - 2, totalPage - 1, totalPage]
    }
    return [1, "...", currentPage - 1, currentPage, currentPage + 1, "...", totalPage]
  }

  // Chỉ có 1 trang thì không cần phân trang
  if (!totalPage || totalPage <= 1) return null

  const pages = getPages()

  return (
    <Pagination className="py-4">
      <PaginationContent className="gap-1.5">
        <PaginationItem>
          <PaginationPrevious
            onClick={(e) => {
              e.preventDefault()
              goToPage(currentPage - 1)
            }}
            aria-disabled={currentPage === 1}
            className={cn(baseItem, currentPage === 1 && disabledItem)}
          />
        </PaginationItem>

        {pages.map((p, index) =>
          p === "..." ? (
            <PaginationItem key={`dots-${index}`}>
              <PaginationEllipsis className="text-slate-400" />
            </PaginationItem>
          ) : (
            <PaginationItem key={p}>
              <PaginationLink
                isActive={p === currentPage}
                onClick={(e) => {
                  e.preventDefault()
                  goToPage(p)
                }}
                className={cn(baseItem, p === currentPage && activeItem)}
              >
                {p}
              </PaginationLink>
            </PaginationItem>
          )
        )}

        <PaginationItem>
          <PaginationNext
            onClick={(e) => {
              e.preventDefault()
              goToPage(currentPage + 1)
            }}
            aria-disabled={currentPage === totalPage}
            className={cn(baseItem, currentPage === totalPage && disabledItem)}
          />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  )
}

export default PaginationAdmin