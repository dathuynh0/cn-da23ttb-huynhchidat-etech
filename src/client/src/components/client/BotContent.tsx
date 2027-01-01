import ReactMarkdown from "react-markdown"

export default function BotContent({ text }: { text: string }) {
  return (
    <div className="space-y-2 whitespace-normal leading-relaxed">
      <ReactMarkdown
        components={{
          ol: ({ children }) => <ol className="list-decimal space-y-2 pl-5">{children}</ol>,
          ul: ({ children }) => <ul className="list-disc space-y-0.5 pl-4">{children}</ul>,
          strong: ({ children }) => <strong className="font-semibold text-slate-900">{children}</strong>,
        }}
      >
        {text}
      </ReactMarkdown>
    </div>
  )
}