
"use client"

import {
  ArrowUpIcon,
  GlobeIcon,
  ImageIcon,
  MessageCircleDashedIcon,
  PaperclipIcon,
  PlusIcon,
  RotateCwIcon,
  TelescopeIcon,
  BotIcon,
  XIcon,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card"

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
} from "@/components/ui/input-group"

import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from "@/components/ui/message-scroller"

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"

import { Message } from "../ui/message"
import { Bubble, BubbleContent } from "../ui/bubble"
import { Textarea } from "../ui/textarea"
import { useChatBotStore } from "@/stores/useChatBotStore"
import { useEffect, useMemo, useRef, useState } from "react"
import { useAuthStore } from "@/stores/useAuthStore"
import BotContent from "./BotContent"

function TypingIndicator() {
  return (
    <div className="flex items-center gap-2 py-1" aria-label="Bot đang trả lời">
      <div className="flex items-center gap-1">
        <span className="h-2 w-2 animate-bounce rounded-full bg-slate-400 [animation-delay:-0.3s]" />
        <span className="h-2 w-2 animate-bounce rounded-full bg-slate-400 [animation-delay:-0.15s]" />
        <span className="h-2 w-2 animate-bounce rounded-full bg-slate-400" />
      </div>
    </div>
  )
}

const WELCOME_MESSAGE = {
  _id: "welcome",
  message: "Xin chào! Mình là TechMate, trợ lý tư vấn của ETech. Mình có thể hỗ trợ gì cho bạn ạ",
  sender: "bot",
}

export function ChatBot() {
  const messages = useChatBotStore(s => s.messages)
  const chatLoading = useChatBotStore(s => s.chatLoading)
  const fetchMessage = useChatBotStore(s => s.fetchMessage)
  const createMessage = useChatBotStore(s => s.createMessage)
  const refreshChat = useChatBotStore(s => s.refreshChat)

  const user = useAuthStore(s => s.user)

  const [message, setMessage] = useState('')
   const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" })
  }, [messages.length, chatLoading])

  useEffect(() => {
    fetchMessage()
  }, [])

  const displayMessages = useMemo(
    () => (messages.length === 0 && !chatLoading ? [WELCOME_MESSAGE] : messages),
    [messages, chatLoading]
  )

  const handleSendMessage = async (message : string) => {
    const content = message.trim()
    if (!content || chatLoading) return

    setMessage('')
    await createMessage(user?._id, content)
  }

  const handleRefreshChat = async () => {
    await refreshChat()
  }

  return (
    <MessageScrollerProvider>
      <Card className="flex h-[600px] w-[380px] max-w-[calc(100vw-24px)] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white p-0 shadow-2xl">

        {/* Header */}
        <CardHeader className="flex flex-row items-center justify-between border-b border-slate-100 bg-white px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-blue-600 text-white shadow-sm">
              <BotIcon size={22} />
            </div>

            <div className="flex flex-col gap-1">
              <h3 className="text-sm font-semibold text-slate-900">
                TechMate
              </h3>

              <div className="flex items-center gap-1.5">
                <span className="text-xs text-slate-500">
                  Trợ lý AI tư vấn thiết bị công nghệ
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <Tooltip>
              <TooltipTrigger
                render={
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-9 w-9 text-slate-500 hover:bg-slate-100"
                    aria-label="Reset conversation"
                    onClick={handleRefreshChat}
                  >
                    <RotateCwIcon size={18} />
                  </Button>
                }
              />
              <TooltipContent>
                <p>Cuộc trò chuyện mới</p>
              </TooltipContent>
            </Tooltip>
          </div>
        </CardHeader>

        <CardContent className="flex-1 overflow-hidden bg-slate-50 p-0">
            <MessageScroller>
              <MessageScrollerViewport>
                <MessageScrollerContent className="p-4">
                  {displayMessages.map((msg) => (
                    <Message
                      key={msg._id}
                      className={
                        msg.sender === "user"
                          ? "justify-end"
                          : "justify-start"
                      }
                    >
                        <Bubble 
                            align={msg.sender === 'user' ? 'end' : 'start'}
                            variant={msg.sender === 'bot' ? 'secondary' : 'outline'}
                        >
                            <BubbleContent>
                                {msg.sender === "bot" ? (
                                  <BotContent text={msg.message} />
                                ) : (
                                  <p className="whitespace-pre-wrap">{msg.message}</p>
                                )}
                                {msg.products?.map((p) => (
                                  <a
                                    key={p.sku}
                                    href={`/products/${p.slug}`}
                                    className="mt-2 flex items-center gap-3 rounded-lg border bg-white p-2"
                                  >
                                    <img src={p.image} alt={p.name} className="h-14 w-14 rounded object-contain" />
                                    <div className="min-w-0">
                                      <p className="truncate text-sm font-medium">{p.name}</p>
                                      {p.variantLabel && <p className="text-xs text-slate-500">{p.variantLabel}</p>}
                                      <p className="text-sm font-semibold text-blue-600">
                                        {(p.salePrice ?? p.price).toLocaleString('vi-VN')}đ
                                      </p>
                                    </div>
                                  </a>
                                ))}
                                {msg.requestUrl && (
                                  <a href={msg.requestUrl} className="mt-2 block text-sm text-blue-600 underline">
                                    Bấm vào đây để đăng ký mua
                                  </a>
                                )}
                            </BubbleContent>
                        </Bubble>
                    </Message>
                  ))}
                  
                  {chatLoading && (
                    <Message className="justify-start">
                      <Bubble align="start" variant="ghost">
                        <BubbleContent>
                          <TypingIndicator />
                        </BubbleContent>
                      </Bubble>
                    </Message>
                  )}
                </MessageScrollerContent>
                
                <div ref={bottomRef} />
              </MessageScrollerViewport>

              <MessageScrollerButton />
            </MessageScroller>
        </CardContent>

        <CardFooter className="border-t border-slate-100 bg-white p-3">
          <div className="w-full">
            <InputGroup className="rounded-xl border-slate-200 bg-white shadow-sm">
                <div className="flex w-full items-center px-3 py-2">
                    <Textarea
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                            e.preventDefault();
                            if (message.trim()) {
                              handleSendMessage(message);
                            }
                          }
                        }}
                        placeholder="Nhập câu hỏi của bạn..."
                        className="w-full resize-none border-none bg-transparent text-sm outline-none focus:ring-0"
                        rows={2}
                    />
                </div>

                <InputGroupAddon align="block-end" className="px-2 pb-2">
                    <DropdownMenu>
                    <DropdownMenuTrigger
                        render={
                          <InputGroupButton
                              aria-label="Thêm"
                              type="button"
                              size="icon-sm"
                              variant="outline"
                              className="rounded-lg"
                          >
                              <PlusIcon size={16} />
                          </InputGroupButton>
                        }
                    />

                    <DropdownMenuContent align="start" side="top" className="w-44">
                        <DropdownMenuItem>
                        <PaperclipIcon />
                            Tải tệp lên
                        </DropdownMenuItem>

                        <DropdownMenuSeparator />

                        <DropdownMenuItem>
                        <ImageIcon />
                            Tạo hình ảnh
                        </DropdownMenuItem>

                        <DropdownMenuItem>
                        <TelescopeIcon />
                            Nghiên cứu
                        </DropdownMenuItem>

                        <DropdownMenuItem>
                        <GlobeIcon />
                            Tìm kiếm web
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                    </DropdownMenu>

                    <InputGroupButton
                        type="button"
                        variant="default"
                        size="icon-sm"
                        className="ml-auto rounded-lg bg-blue-600 hover:bg-blue-700"
                        disabled={chatLoading}
                        onClick={() => handleSendMessage(message)}
                    >
                    <ArrowUpIcon size={18} />
                    <span className="sr-only">Gửi</span>
                    </InputGroupButton>
                </InputGroupAddon>
                </InputGroup>
          </div>
        </CardFooter>
      </Card>
    </MessageScrollerProvider>
  )
}
