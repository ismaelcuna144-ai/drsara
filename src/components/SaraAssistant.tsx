import { FormEvent, useEffect, useRef, useState } from 'react';
import {
  BotMessageSquare,
  MessageCircle,
  RotateCcw,
  Send,
  X,
} from 'lucide-react';
import { IMAGES, getWhatsAppUrl } from '../constants/links';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  suggestWhatsApp?: boolean;
}

const QUICK_QUESTIONS = [
  'O que oferece a Dra. Sara?',
  'Como funciona o Protocolo 3D?',
  'O que é a Dieta Metabólica?',
  'Atende homens e praticantes de desporto?',
  'Vou passar fome ou ter restrições?',
  'Como marcar consulta e valores?',
];

const INITIAL_MESSAGE: ChatMessage = {
  id: 'welcome',
  role: 'assistant',
  text: 'Olá! Sou a Assistente Virtual da Dra. Sara. Posso responder a qualquer dúvida sobre o acompanhamento nutricional, educação alimentar, psicologia do comportamento, Protocolo 3D, resultados ou marcação de consulta.',
};

interface SaraAssistantProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

export function SaraAssistant({ isOpen, onOpenChange }: SaraAssistantProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_MESSAGE]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading, isOpen]);

  useEffect(() => {
    if (isOpen) {
      const timer = window.setTimeout(() => {
        inputRef.current?.focus();
      }, 120);
      return () => window.clearTimeout(timer);
    }
  }, [isOpen]);

  async function sendMessage(text: string) {
    const trimmed = text.trim();
    if (!trimmed || isLoading) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInputValue('');
    setErrorMessage(null);
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: nextHistory
            .filter((m) => m.id !== 'welcome')
            .map((m) => ({ role: m.role, text: m.text })),
        }),
      });

      const rawText = await response.text();
      let data: { reply?: string; suggestWhatsApp?: boolean; error?: string } = {};
      try {
        data = JSON.parse(rawText) as {
          reply?: string;
          suggestWhatsApp?: boolean;
          error?: string;
        };
      } catch {
        throw new Error(
          'Não foi possível interpretar a resposta do servidor. Tenta novamente.'
        );
      }

      if (!response.ok || !data.reply) {
        throw new Error(
          data.error || 'Não foi possível responder neste momento. Tenta novamente.'
        );
      }

      const assistantMsg: ChatMessage = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        text: data.reply,
        suggestWhatsApp: Boolean(data.suggestWhatsApp),
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Erro ao contactar a assistente. Podes falar diretamente no WhatsApp.';
      setErrorMessage(msg);
    } finally {
      setIsLoading(false);
    }
  }

  function handleFormSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    void sendMessage(inputValue);
  }

  function handleReset() {
    if (isLoading) return;
    setMessages([INITIAL_MESSAGE]);
    setErrorMessage(null);
    setInputValue('');
  }

  return (
    <div className="fixed right-4 bottom-4 z-50 flex flex-col items-end gap-2.5 sm:right-6 sm:bottom-6">
      {isOpen ? (
        <section
          aria-label="Assistente Virtual da Dra. Sara"
          className="flex h-[min(80vh,560px)] w-[calc(100vw-2rem)] max-w-[400px] flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#0B0F18]/95 backdrop-blur-2xl shadow-[0_32px_90px_-18px_rgba(30,58,110,0.65),0_20px_50px_-16px_rgba(0,0,0,0.92)]"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-white/10 bg-[#0D1424]/95 px-4 py-3.5">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 shrink-0 overflow-hidden rounded-full border border-[#5E88D4]/50 bg-[#111726]">
                <img
                  src={IMAGES.heroPortrait}
                  alt="Dra. Sara"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover object-top"
                />
              </div>
              <div>
                <h3 className="font-display text-sm font-bold leading-none text-white">
                  Assistente Dra. Sara
                </h3>
                <p className="mt-1 text-[11px] font-medium text-[#84A7E8]">
                  Nutrição · Protocolo 3D · Atendimento
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              {messages.length > 1 && (
                <button
                  type="button"
                  onClick={handleReset}
                  aria-label="Reiniciar conversa"
                  title="Nova conversa"
                  className="rounded-full p-1.5 text-[#94A3B8] transition-colors hover:bg-white/10 hover:text-white"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => onOpenChange(false)}
                aria-label="Fechar assistente"
                className="rounded-full p-1.5 text-[#94A3B8] transition-colors hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div ref={scrollRef} className="flex-1 space-y-3.5 overflow-y-auto p-4">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.role === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`max-w-[86%] rounded-2xl px-4 py-3 text-[13px] leading-relaxed ${
                    msg.role === 'user'
                      ? 'border border-[#5E88D4]/30 bg-[#1E3A6E] text-white'
                      : 'border border-white/10 bg-[#111726]/90 text-[#E2E8F0]'
                  }`}
                >
                  <p className="whitespace-pre-line">{msg.text}</p>

                  {msg.suggestWhatsApp && (
                    <a
                      href={getWhatsAppUrl(
                        'Olá Dra. Sara, falei com a assistente do site e gostaria de agendar / saber mais sobre o acompanhamento.'
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3 inline-flex items-center gap-2 rounded-full border border-white/20 bg-[#1E3A6E] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#274B8E]"
                    >
                      <MessageCircle className="h-3.5 w-3.5 shrink-0" />
                      <span>Falar no WhatsApp</span>
                    </a>
                  )}
                </div>
              </div>
            ))}

            {messages.length === 1 && !isLoading && (
              <div className="pt-1">
                <p className="mb-2 text-[11px] font-semibold tracking-wide text-[#84A7E8]">
                  Perguntas frequentes:
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_QUESTIONS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => void sendMessage(q)}
                      className="rounded-lg border border-white/10 bg-[#111726]/80 px-3 py-1.5 text-left text-xs text-[#CBD5E1] transition-all duration-150 hover:border-[#5E88D4]/60 hover:bg-[#1E3A6E]/35 hover:text-white"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {isLoading && (
              <div className="flex items-start">
                <div className="rounded-2xl border border-white/10 bg-[#111726]/90 px-4 py-2.5 text-xs text-[#84A7E8]">
                  A preparar resposta...
                </div>
              </div>
            )}

            {errorMessage && (
              <div
                role="alert"
                className="rounded-xl border border-white/15 bg-[#111726] p-3.5 text-xs text-[#E2E8F0]"
              >
                <p>{errorMessage}</p>
                <a
                  href={getWhatsAppUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2.5 inline-flex items-center gap-1.5 font-semibold text-[#84A7E8] underline transition-colors hover:text-white"
                >
                  Falar diretamente no WhatsApp →
                </a>
              </div>
            )}
          </div>

          {/* Input */}
          <form
            onSubmit={handleFormSubmit}
            className="flex items-center gap-2 border-t border-white/10 bg-[#090C12]/90 p-3"
          >
            <input
              ref={inputRef}
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Pergunta qualquer coisa sobre os serviços..."
              aria-label="Pergunta sobre os serviços da Dra. Sara"
              disabled={isLoading}
              className="flex-1 rounded-full border border-white/15 bg-[#111726] px-4 py-2.5 text-xs text-white placeholder:text-[#64748B] focus:border-[#5E88D4] focus:bg-[#0D1424] focus:outline-none disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={isLoading || inputValue.trim().length === 0}
              aria-label="Enviar pergunta"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/15 bg-[#1E3A6E] text-white transition-colors hover:bg-[#274B8E] disabled:opacity-40"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </section>
      ) : (
        <>
          <button
            type="button"
            onClick={() => onOpenChange(true)}
            aria-label="Abrir Assistente Virtual da Dra. Sara"
            className="inline-flex h-12 items-center gap-2.5 rounded-full border border-[#5E88D4]/45 bg-[#0D1424]/95 px-5 text-sm font-semibold text-white backdrop-blur-xl shadow-[0_18px_38px_-10px_rgba(0,0,0,0.85),0_0_24px_-6px_rgba(30,58,110,0.75)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#84A7E8] hover:bg-[#1E3A6E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#84A7E8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#090C12]"
          >
            <BotMessageSquare className="h-4 w-4 shrink-0 text-[#84A7E8]" />
            <span className="whitespace-nowrap">Tirar Dúvidas</span>
          </button>

          <a
            href={getWhatsAppUrl()}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Falar com a Dra. Sara no WhatsApp"
            className="inline-flex h-12 items-center gap-2.5 rounded-full border border-white/15 bg-[#1E3A6E] px-5 text-sm font-semibold text-white shadow-[0_16px_34px_-8px_rgba(30,58,110,0.85)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#274B8E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#84A7E8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#090C12]"
          >
            <MessageCircle className="h-4 w-4 shrink-0" />
            <span className="whitespace-nowrap">WhatsApp</span>
          </a>
        </>
      )}
    </div>
  );
}
