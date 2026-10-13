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

const PaginationAdmin = ({ currentPage, totalPage, onChange }: PaginationProp) => {
    const pagination = () => {
        const pages = []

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
        <Pagination className="py-4">
            <PaginationContent className="space-x-2">
                 <PaginationItem>
                    <PaginationPrevious
                        onClick={(e) => {
                            e.preventDefault()
                            onChange(currentPage - 1)
                        }}
                        className={`text-white bg-blue-900 ${currentPage === 1 && 'pointer-events-none opacity-50'}`}
                    />
                </PaginationItem>
                {
                    pages.map((p, index) => 
                    p === '...' ? (
                        <PaginationItem key={`dot-${index}`}>
                            <PaginationEllipsis className={`text-white bg-blue-900`} />
                        </PaginationItem>
                    ) : (
                        <PaginationItem key={p}>
                            <PaginationLink
                                isActive={p === currentPage}
                                onClick={(e) => {
                                    e.preventDefault()
                                    onChange(p)
                                }}
                                className={`text-white bg-blue-900 ${p === currentPage && 'bg-none'}`}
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
                        className={`text-white bg-blue-900 ${currentPage === totalPage && 'pointer-events-none opacity-50'}`}
                    />
                </PaginationItem>
            </PaginationContent>
        </Pagination>
    )
}

export default PaginationAdmin