'use client'

import { useState, useRef, useEffect } from 'react'
import { useChatStore } from '@/store/chatStore'

export default function Home() {
  const [input, setInput] = useState('')

  const messages = useChatStore(state => state.messages)
  const addMessage = useChatStore(state => state.addMessage)
  const updateMessage = useChatStore(state => state.updateMessage)
  const loading = useChatStore(state => state.loading)
  const setLoading = useChatStore(state => state.setLoading)

  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSend = async () => {
    if (!input.trim() || loading) return

    const userMsg = { role: 'user' as const, content: input }
    addMessage(userMsg)
    setInput('')
    setLoading(true)

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...messages, userMsg],
        }),
      })

      if (!res.body) {
        setLoading(false)
        return
      }

      const reader = res.body.getReader()
      const decoder = new TextDecoder()
      let result = ''

      addMessage({ role: 'assistant' as const, content: '' })
      const assistantIndex = messages.length

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        result += decoder.decode(value, { stream: true })
        updateMessage(assistantIndex, result)
      }
    } catch (error) {
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="max-w-3xl mx-auto h-screen flex flex-col">
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`p-3 rounded-lg ${
              msg.role === 'user' ? 'bg-blue-500 text-white ml-auto' : 'bg-gray-100 text-black'
            } max-w-[80%]`}
          >
            {msg.content}
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-4 border-t flex gap-2">
        <input
          className="flex-1 border p-2 rounded"
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="输入问题..."
          onKeyDown={e => {
            if (e.key === 'Enter') handleSend()
          }}
        />
        <button
          onClick={handleSend}
          disabled={loading}
          className="bg-blue-500 text-white px-4 rounded"
        >
          {loading ? '思考中...' : '发送'}
        </button>
      </div>
    </main>
  )
}
