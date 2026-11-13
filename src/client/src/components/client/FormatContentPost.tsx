import { useEffect, useMemo, useRef, useState } from "react";
import DOMPurify from "dompurify";
import { ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/button";

DOMPurify.addHook("afterSanitizeAttributes", (node) => {
    if (node.tagName === "A") {
        node.setAttribute("target", "_blank");
        node.setAttribute("rel", "noopener noreferrer");
    }

    if (node instanceof HTMLElement && node.hasAttribute("style")) {
        node.style.removeProperty("background");
        node.style.removeProperty("background-color");
        node.style.removeProperty("background-image");

        if (!node.getAttribute("style")?.trim()) node.removeAttribute("style");
    }
});

interface FormatContentPostProps {
    html?: string;
    collapsible?: boolean;
    collapsedHeight?: number;
}

const FormatContentPost = ({
    html,
    collapsible = false,
    collapsedHeight = 600,
}: FormatContentPostProps) => {
    const [expanded, setExpanded] = useState(false);
    const [overflowing, setOverflowing] = useState(false);
    const contentRef = useRef<HTMLDivElement>(null);

    const safeHtml = useMemo(
        () => DOMPurify.sanitize(html ?? "", { ADD_ATTR: ["target"] }),
        [html]
    );

    useEffect(() => {
        if (!collapsible || !contentRef.current) return;
        setOverflowing(contentRef.current.scrollHeight > collapsedHeight);
        setExpanded(false);
    }, [safeHtml, collapsible, collapsedHeight]);

    const isCollapsed = collapsible && overflowing && !expanded;

    return (
        <div>
            <div
                className="relative overflow-hidden"
                style={isCollapsed ? { maxHeight: collapsedHeight } : undefined}
            >
                <div
                    ref={contentRef}
                    className="post-content overflow-x-auto break-words"
                    dangerouslySetInnerHTML={{ __html: safeHtml }}
                />
                {isCollapsed && (
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-white to-transparent" />
                )}
            </div>

            {collapsible && overflowing && (
                <div className="mt-2 flex justify-center">
                    <Button variant="ghost" className="text-blue-800" onClick={() => setExpanded((v) => !v)}>
                        {expanded ? (
                            <>Thu gọn <ChevronUp className="size-4" /></>
                        ) : (
                            <>Xem thêm <ChevronDown className="size-4" /></>
                        )}
                    </Button>
                </div>
            )}
        </div>
    );
};

export default FormatContentPost;