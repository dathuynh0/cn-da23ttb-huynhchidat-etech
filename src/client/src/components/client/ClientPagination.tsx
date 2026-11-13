import { cn } from "@/lib/utils"
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"

interface PaginationProp {
    currentPage: number;
    totalPage: number;
    onChange: (currentPage: number) => void;
}

const ClientPagination = ({ currentPage, totalPage, onChange }: PaginationProp) => {
    const pagination = () => {
        const pages: (number | string)[] = []

        if (!totalPage || totalPage <= 4) {
            for (let i = 1; i <= totalPage; i++) {
                pages.push(i);
            }
        } else if (currentPage < 3) {
            pages.push(1, 2, 3, '...', totalPage);
        } else if (currentPage >= totalPage - 1) {
            pages.push(1, '...', totalPage - 2, totalPage - 1, totalPage);
        } else {
            pages.push(1, '...', currentPage - 1, currentPage, currentPage + 1, '...', totalPage);
        }

        return pages;
    }

    const pages = pagination()

    return (
        <Pagination className="py-6">
            <PaginationContent className="gap-2">
                <PaginationItem>
                    <PaginationPrevious
                        onClick={(e) => {
                            e.preventDefault()
                            onChange(currentPage - 1)
                        }}
                        className={cn(
                            "h-8 cursor-pointer rounded-md border border-gray-200 bg-white px-3 text-sm font-medium text-gray-700 transition-colors hover:border-blue-300 hover:bg-blue-50 hover:text-blue-900",
                            currentPage === 1 && "pointer-events-none opacity-40"
                        )}
                    />
                </PaginationItem>
                {
                    pages.map((p, index) =>
                    p === '...' ? (
                        <PaginationItem key={`dot-${index}`}>
                            <PaginationEllipsis className="size-9 text-gray-400" />
                        </PaginationItem>
                    ) : (
                        <PaginationItem key={p}>
                            <PaginationLink
                                isActive={p === currentPage}
                                onClick={(e) => {
                                    e.preventDefault()
                                    onChange(p as number)
                                }}
                                className={cn(
                                    "size-8 cursor-pointer rounded-md border border-gray-200 bg-white text-sm font-medium text-gray-700 transition-colors hover:border-blue-300 hover:bg-blue-50 hover:text-blue-900",
                                    p === currentPage && "border-blue-900 bg-blue-900 text-white hover:border-blue-900 hover:bg-blue-900 hover:text-white"
                                )}
                            >{p}</PaginationLink>
                        </PaginationItem>
                    ))
                }
                <PaginationItem>
                    <PaginationNext
                        onClick={(e) => {
                            e.preventDefault()
                            onChange(currentPage + 1)
                        }}
                        className={cn(
                            "h-8 cursor-pointer rounded-md border border-gray-200 bg-white px-3 text-sm font-medium text-gray-700 transition-colors hover:border-blue-300 hover:bg-blue-50 hover:text-blue-900",
                            currentPage === totalPage && "pointer-events-none opacity-40"
                        )}
                    />
                </PaginationItem>
            </PaginationContent>
        </Pagination>
    )
}

export default ClientPagination