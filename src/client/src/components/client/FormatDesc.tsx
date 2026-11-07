import { useMemo, useState } from 'react'
import DOMPurify from 'dompurify'
import { Button } from '@/components/ui/button'
import { ChevronDown, ChevronUp } from 'lucide-react'


DOMPurify.addHook('afterSanitizeAttributes', node => {
    if (node.tagName === 'A') {
        node.setAttribute('target', '_blank')
        node.setAttribute('rel', 'noopener noreferrer')
    }
})

const FormatDesc = ({ html }: { html?: string }) => {
    const [expanded, setExpanded] = useState(false)

    const safeHtml = useMemo(
        () => DOMPurify.sanitize(html ?? '', { ADD_ATTR: ['target'] }),
        [html]
    )

    if (!safeHtml) return null

    return (
        <section>
            <div className={`relative overflow-hidden ${expanded ? '' : 'max-h-[600px]'}`}>
                <div className="overflow-x-auto" dangerouslySetInnerHTML={{ __html: safeHtml }} />

                {!expanded && (
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-white to-transparent" />
                )}
            </div>

            <div className="mt-3 text-center">
                <Button variant="outline" size={'lg'} onClick={() => setExpanded(e => !e)}>
                    {expanded ? (
                        <>
                            <ChevronUp /> Thu gọn
                        </>
                    ) : (
                        <>
                            <ChevronDown /> Xem thêm
                        </>
                    )}
                </Button>
            </div>
        </section>
    )
}

export default FormatDesc