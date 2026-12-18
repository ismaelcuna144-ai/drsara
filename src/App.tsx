import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  BotMessageSquare,
  Instagram,
  Menu,
  MessageCircle,
  X,
} from 'lucide-react';
import { SaraAssistant } from './components/SaraAssistant';
import {
  getWhatsAppUrl,
  INSTAGRAM_URL,
  LINKTREE_URL,
  THREADS_URL,
} from './constants/links';

const IMAGES = {
  heroNavyBlazer:
    '/assets/aistudio/869847620_1747814540685637_4922999068561515695_n_8345b84d.jpg',
  aboutWhiteBlouse:
    '/assets/aistudio/724782988_122097031353365871_6124753637375975941_n_1cc87641.jpg',
  resultDress:
    '/assets/aistudio/942517177_18653098090045460_1518381203291471633_n_014d53a4.jpg',
  resultCyclist:
    '/assets/aistudio/944551209_18653098066045460_3869072248711594754_n_43dd6b1b.jpg',
  resultCore:
    '/assets/aistudio/943680193_18653098051045460_6690527560480150943_n_3d8aecc7.jpg',
  resultFullBody:
    '/assets/aistudio/942208785_18653098213045460_7923098434141295674_n_369dbe59.jpg',
} as const;

const NAV_LINKS = [
  { label: 'Início', href: '#inicio' },
  { label: 'Sobre', href: '#sobre' },
  { label: 'Serviços', href: '#servicos' },
  { label: 'Resultados', href: '#resultados' },
  { label: 'Contactos', href: '#contactos' },
];

interface ServiceItem {
  numeral: string;
  title: string;
  description: string;
  focus: string;
  whatsappMessage: string;
}

const SERVICES: ServiceItem[] = [
  {
    numeral: 'I',
    title: 'Acompanhamento nutricional',
    description:
      'Estratégia clínica personalizada construída sobre o seu metabolismo, exames, rotina e preferências reais — sem restrições extremas.',
    focus: 'Protocolo clínico individual',
    whatsappMessage:
      'Olá Dra. Sara, gostaria de saber mais sobre o Acompanhamento nutricional.',
  },
  {
    numeral: 'II',
    title: 'Educação alimentar e hábitos',
    description:
      'Autonomia prática para planear refeições, interpretar os sinais de saciedade e manter consistência mesmo em semanas exigentes.',
    focus: 'Rotina e autonomia diária',
    whatsappMessage:
      'Olá Dra. Sara, gostaria de saber mais sobre Educação alimentar e hábitos.',
  },
  {
    numeral: 'III',
    title: 'Psicologia e comportamento alimentar',
    description:
      'Ferramentas comportamentais para gerir gatilhos emocionais, reduzir a ansiedade alimentar e eliminar o ciclo de culpa.',
    focus: 'Comportamento e longevidade',
    whatsappMessage:
      'Olá Dra. Sara, gostaria de saber mais sobre Psicologia e comportamento alimentar.',
  },
];

type ResultCategory = 'todos' | 'nutricao' | 'habitos' | 'comportamento';

interface ResultItem {
  id: string;
  category: Exclude<ResultCategory, 'todos'>;
  categoryLabel: string;
  title: string;
  summary: string;
  tag: string;
  image: string;
  imageAlt: string;
}

const RESULTS: ResultItem[] = [
  {
    id: 'protocolo-silhueta',
    category: 'nutricao',
    categoryLabel: 'Protocolo 3D · Acompanhamento nutricional',
    title: 'Redefinição corporal e leveza sustentável',
    summary:
      'Evolução expressiva da silhueta e redução consistente de medidas com plano nutricional personalizado à rotina real.',
    tag: 'Antes & Depois · Protocolo 3D',
    image: IMAGES.resultDress,
    imageAlt:
      'Transformação Antes e Depois no Protocolo 3D by Dra Sara com redefinição da silhueta',
  },
  {
    id: 'protocolo-performance',
    category: 'nutricao',
    categoryLabel: 'Nutrição metabólica & performance',
    title: 'Redução abdominal e energia no desporto',
    summary:
      'Estratégia clínica focada em perda de gordura abdominal e preservação da massa magra para mais rendimento no ciclismo.',
    tag: 'Antes & Depois · Saúde Masculina',
    image: IMAGES.resultCyclist,
    imageAlt:
      'Transformação Antes e Depois de praticante de ciclismo no Protocolo 3D by Dra Sara',
  },
  {
    id: 'protocolo-habitos',
    category: 'habitos',
    categoryLabel: 'Educação alimentar & hábitos',
    title: 'Desinflamação e recomposição abdominal',
    summary:
      'Organização prática das refeições diárias que promove redução de volume abdominal sem restrições extremas.',
    tag: 'Antes & Depois · Rotina Consistente',
    image: IMAGES.resultCore,
    imageAlt:
      'Transformação Antes e Depois focada em redução abdominal no Protocolo 3D by Dra Sara',
  },
  {
    id: 'protocolo-comportamento',
    category: 'comportamento',
    categoryLabel: 'Comportamento alimentar & longevidade',
    title: 'Emagrecimento global e mudança de estilo de vida',
    summary:
      'Acompanhamento integrado que une nutrição e comportamento para resultados duradouros da cabeça aos pés.',
    tag: 'Antes & Depois · Transformação Global',
    image: IMAGES.resultFullBody,
    imageAlt:
      'Transformação corporal global Antes e Depois no Protocolo 3D by Dra Sara',
  },
];

const RESULT_FILTERS: Array<{ id: ResultCategory; label: string }> = [
  { id: 'todos', label: 'Todos' },
  { id: 'nutricao', label: 'Nutrição' },
  { id: 'habitos', label: 'Hábitos' },
  { id: 'comportamento', label: 'Comportamento' },
];

function SplashIntro({ onComplete }: { onComplete: () => void }) {
  const [progress, setProgress] = useState(0);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          window.clearInterval(timer);
          return 100;
        }
        return prev + 2;
      });
    }, 20);

    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (progress < 100) return;
    const t1 = window.setTimeout(() => setExiting(true), 150);
    const t2 = window.setTimeout(() => onComplete(), 680);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [progress, onComplete]);

  return (
    <div
      aria-hidden={exiting}
      className={`fixed inset-0 z-[100] flex flex-col justify-end bg-[#090C12] px-6 py-8 transition-opacity duration-500 sm:px-10 sm:py-10 ${
        exiting ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      <div className="flex items-end justify-between gap-6">
        <div className="font-display text-7xl font-bold leading-none tracking-tight text-white tabular-nums sm:text-9xl">
          {String(progress).padStart(2, '0')}
        </div>
        <div className="text-right">
          <p className="font-display text-lg font-semibold tracking-wide text-white">
            Dra. Sara
          </p>
          <p className="mt-1 text-xs tracking-wide text-[#93A4C4]">
            Nutrição · Comportamento · Bem-estar
          </p>
        </div>
      </div>
      <div className="mt-6 h-[2px] w-full overflow-hidden bg-white/10">
        <div
          style={{ width: `${progress}%` }}
          className="h-full bg-[#2A4E8E] transition-all duration-75"
        />
      </div>
    </div>
  );
}

function RevealBlock({
  children,
  delayMs = 0,
  className = '',
}: {
  children: React.ReactNode;
  delayMs?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          io.disconnect();
        }
      },
      { threshold: 0.12 }
    );

    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0)' : 'translateY(22px)',
        filter: visible ? 'blur(0px)' : 'blur(6px)',
        transition: `opacity 0.65s cubic-bezier(0.16, 1, 0.3, 1) ${delayMs}ms, transform 0.65s cubic-bezier(0.16, 1, 0.3, 1) ${delayMs}ms, filter 0.65s cubic-bezier(0.16, 1, 0.3, 1) ${delayMs}ms`,
      }}
      className={className}
    >
      {children}
    </div>
  );
}

function SpotlightServiceCard({
  service,
  delayMs,
}: {
  service: ServiceItem;
  delayMs: number;
}) {
  const cardRef = useRef<HTMLElement | null>(null);
  const [coords, setCoords] = useState({ x: 0, y: 0, active: false });

  function handleMouseMove(e: React.MouseEvent<HTMLElement>) {
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    setCoords({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      active: true,
    });
  }

  return (
    <RevealBlock delayMs={delayMs} className="h-full">
      <article
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setCoords((prev) => ({ ...prev, active: false }))}
        className="group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-white/10 bg-[#0D121C]/80 p-7 backdrop-blur-xl shadow-[0_24px_60px_-24px_rgba(0,0,0,0.75)] transition-all duration-300 hover:-translate-y-1.5 hover:border-[#2A4E8E]/60 sm:p-8"
      >
        <div
          aria-hidden="true"
          style={{
            opacity: coords.active ? 1 : 0,
            background: `radial-gradient(380px circle at ${coords.x}px ${coords.y}px, rgba(30, 58, 110, 0.38), transparent 65%)`,
          }}
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        />

        <div className="relative z-10">
          <div className="flex items-baseline justify-between border-b border-white/10 pb-4">
            <span className="font-display text-3xl font-bold tracking-tight text-[#5E88D4]">
              {service.numeral}
            </span>
            <span className="text-xs font-medium tracking-wide text-[#94A3B8]">
              {service.focus}
            </span>
          </div>

          <h3 className="mt-6 font-display text-2xl font-bold leading-snug tracking-tight text-white">
            {service.title}
          </h3>

          <p className="mt-3 text-sm leading-[1.7] tracking-[0.01em] text-[#CBD5E1]">
            {service.description}
          </p>
        </div>

        <div className="relative z-10 mt-8 pt-2">
          <a
            href={getWhatsAppUrl(service.whatsappMessage)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-white/15 bg-[#1E3A6E]/30 px-5 py-3 text-sm font-semibold text-white transition-all duration-200 group-hover:border-[#2A4E8E] group-hover:bg-[#1E3A6E]"
          >
            <MessageCircle className="h-4 w-4 shrink-0" />
            <span>Falar no WhatsApp</span>
          </a>
        </div>
      </article>
    </RevealBlock>
  );
}

function ResilientPhoto({
  src,
  alt,
  className = '',
}: {
  src: string;
  alt: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex items-center justify-center bg-[#0D121C] p-6 text-center text-sm text-[#94A3B8] ${className}`}
      >
        <span>{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeFilter, setActiveFilter] = useState<ResultCategory>('todos');
  const [assistantOpen, setAssistantOpen] = useState(false);

  const filteredResults =
    activeFilter === 'todos'
      ? RESULTS
      : RESULTS.filter((item) => item.category === activeFilter);

  return (
    <div className="min-h-screen bg-[#090C12] text-[#F8FAFC]">
      {showSplash && <SplashIntro onComplete={() => setShowSplash(false)} />}

      {/* NAVBAR */}
      <header className="fixed top-0 inset-x-0 z-50 border-b border-white/10 bg-[#090C12]/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6 lg:px-8">
          <a
            href="#inicio"
            className="font-display text-2xl font-bold tracking-tight text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2A4E8E] rounded"
          >
            Dra. Sara
          </a>

          <nav
            aria-label="Navegação principal"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#CBD5E1]"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="relative py-1 whitespace-nowrap shrink-0 transition-colors duration-200 hover:text-white after:absolute after:bottom-0 after:left-0 after:h-[1.5px] after:w-0 after:bg-[#5E88D4] after:transition-all after:duration-200 hover:after:w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2A4E8E] rounded"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <a
              href={getWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center justify-center rounded-full bg-[#1E3A6E] border border-white/15 px-5 py-2.5 text-sm font-semibold text-white whitespace-nowrap shrink-0 shadow-[0_12px_28px_-8px_rgba(30,58,110,0.75)] transition-all duration-200 hover:bg-[#274B8E] hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5E88D4]"
            >
              Falar Comigo
            </a>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? 'Fechar menu' : 'Abrir menu'}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white backdrop-blur-md transition-colors hover:bg-white/10 md:hidden"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="border-t border-white/10 bg-[#090C12]/95 px-4 py-5 backdrop-blur-xl md:hidden">
            <nav className="flex flex-col gap-1" aria-label="Navegação móvel">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-xl px-3 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1E3A6E]/30"
                >
                  {link.label}
                </a>
              ))}
              <a
                href={getWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMobileMenuOpen(false)}
                className="mt-3 inline-flex items-center justify-center rounded-full bg-[#1E3A6E] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#274B8E]"
              >
                Falar Comigo
              </a>
            </nav>
          </div>
        )}
      </header>

      <main>
        {/* HERO SECTION — FOTO REAL DA DRA. SARA EM PROPORÇÃO NATIVA E SOMBRA INTEGRADA */}
        <section
          id="inicio"
          className="relative flex min-h-screen flex-col justify-center overflow-hidden pt-20 pb-14 md:pt-24 md:pb-24"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 futuristic-navy-grid opacity-30"
          />

          {/* Ambient Steel Navy Aura Shadow behind Portrait */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-24 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-[#1E3A6E]/35 blur-3xl md:left-auto md:right-[10%] md:top-28 md:h-[480px] md:w-[480px] md:translate-x-0"
          />

          {/* Background Photo Container: native 1:1 proportion, starts cleanly below navbar */}
          <div className="relative mx-auto w-full max-w-[420px] px-4 md:pointer-events-none md:absolute md:top-20 md:right-4 md:bottom-6 md:max-w-none md:w-auto md:px-0 lg:right-[4%]">
            <div className="relative aspect-square w-full overflow-hidden rounded-2xl bg-[#090C12] shadow-[0_28px_80px_-18px_rgba(30,58,110,0.55),0_20px_50px_-16px_rgba(0,0,0,0.9)] md:h-full md:max-h-[760px] md:w-auto">
              <ResilientPhoto
                src={IMAGES.heroNavyBlazer}
                alt="Dra. Sara — Especialista em Nutrição Funcional e Comportamento Alimentar"
                className="cinema-photo-motion h-full w-full object-cover object-top"
              />
              <div
                aria-hidden="true"
                className="cinema-light-sweep pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-[#84A7E8]/14 to-transparent"
              />
              {/* Soft matching edge shadows so photo melts cleanly into obsidian */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#090C12] via-[#090C12]/15 via-30% to-transparent"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 hidden md:block bg-gradient-to-r from-[#090C12] via-[#090C12]/35 via-35% to-transparent"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-2xl ring-1 ring-inset ring-white/10"
              />
            </div>
          </div>

          <div className="relative z-10 mx-auto -mt-8 w-full max-w-6xl px-4 sm:px-6 md:mt-0 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-[0.16em] text-[#84A7E8] sm:text-sm">
                Nutrição · Comportamento Alimentar · Bem-estar
              </p>

              <h1 className="mt-4 font-display text-[clamp(2.35rem,5vw,4.45rem)] font-bold leading-[1.04] tracking-[-0.03em] text-white text-balance drop-shadow-[0_6px_24px_rgba(9,12,18,0.85)]">
                Emagreça com precisão científica e equilíbrio sustentável
              </h1>

              <p className="mt-5 max-w-xl text-base leading-[1.7] tracking-[0.01em] text-[#D1D9E6] sm:text-lg">
                Acompanhamento clínico personalizado com a Dra. Sara que une nutrição funcional,
                estratégia metabólica e psicologia do comportamento alimentar.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <a
                  href={getWhatsAppUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2.5 rounded-full bg-[#1E3A6E] border border-white/15 px-7 py-4 text-sm font-semibold text-white whitespace-nowrap shrink-0 shadow-[0_18px_38px_-10px_rgba(30,58,110,0.85)] transition-all duration-200 hover:bg-[#274B8E] hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#84A7E8]"
                >
                  <MessageCircle className="h-4 w-4 shrink-0" />
                  <span>Falar comigo pelo WhatsApp</span>
                </a>

                <a
                  href="#sobre"
                  className="inline-flex items-center justify-center rounded-full border border-white/20 bg-[#090C12]/70 px-6 py-4 text-sm font-semibold text-white whitespace-nowrap shrink-0 backdrop-blur-xl transition-all duration-200 hover:border-[#5E88D4] hover:bg-[#1E3A6E]/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
                >
                  Conhecer o meu trabalho
                </a>
              </div>

              <div className="mt-12 grid grid-cols-3 gap-6 border-t border-white/15 pt-7">
                <div>
                  <p className="font-display text-2xl font-bold tracking-tight text-white tabular-nums sm:text-3xl">
                    +50.000
                  </p>
                  <p className="mt-1 text-xs leading-snug text-[#94A3B8]">
                    Vidas transformadas no Protocolo 3D
                  </p>
                </div>
                <div>
                  <p className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
                    3 Pilares
                  </p>
                  <p className="mt-1 text-xs leading-snug text-[#94A3B8]">
                    Nutrição, Hábitos e Psicologia
                  </p>
                </div>
                <div>
                  <p className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
                    Online
                  </p>
                  <p className="mt-1 text-xs leading-snug text-[#94A3B8]">
                    Acompanhamento próximo e pessoal
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECÇÃO SOBRE */}
        <section
          id="sobre"
          className="scroll-mt-20 border-t border-white/10 bg-[#0B0F18] py-20 sm:py-28"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14">
              <RevealBlock className="lg:col-span-5">
                <div className="relative mx-auto aspect-[4/5] w-full max-w-[440px] overflow-hidden rounded-2xl border border-white/12 bg-[#111726] shadow-[0_28px_70px_-18px_rgba(30,58,110,0.45),0_20px_50px_-16px_rgba(0,0,0,0.85)]">
                  <ResilientPhoto
                    src={IMAGES.aboutWhiteBlouse}
                    alt="Dra. Sara — Abordagem clínica e humana"
                    className="h-full w-full object-cover object-top"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#090C12]/70 via-transparent via-35% to-[#090C12]/10"
                  />
                </div>
              </RevealBlock>

              <RevealBlock
                delayMs={110}
                className="flex flex-col justify-center lg:col-span-7"
              >
                <p className="text-xs font-semibold tracking-[0.16em] text-[#84A7E8]">
                  Sobre a Dra. Sara
                </p>

                <h2 className="mt-3 font-display text-3xl font-bold leading-[1.1] tracking-[-0.025em] text-white text-balance sm:text-4xl lg:text-[2.75rem]">
                  Ciência clínica aliada a um olhar humano sobre a sua história
                </h2>

                <p className="mt-5 text-[15px] leading-[1.75] tracking-[0.01em] text-[#CBD5E1]">
                  O emagrecimento sustentável não acontece por força de regras rígidas ou culpa.
                  Cada pessoa carrega uma rotina, um metabolismo e uma história emocional única — e é
                  precisamente a partir dessa individualidade que o meu acompanhamento começa.
                </p>

                <p className="mt-3 text-[15px] leading-[1.75] tracking-[0.01em] text-[#CBD5E1]">
                  Ao integrar a nutrição funcional ao comportamento alimentar, transformamos a
                  alimentação numa aliada diária que devolve energia, saúde metabólica e liberdade.
                </p>

                <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="rounded-xl border border-white/10 bg-[#111726]/80 p-6 backdrop-blur-xl">
                    <p className="font-display text-xs font-bold tracking-[0.12em] text-[#84A7E8] uppercase">
                      Experiência
                    </p>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#CBD5E1]">
                      Prática clínica dedicada à Dieta Metabólica e ao Protocolo 3D, com milhares de
                      pacientes acompanhados rumo a resultados definitivos.
                    </p>
                  </div>

                  <div className="rounded-xl border border-white/10 bg-[#111726]/80 p-6 backdrop-blur-xl">
                    <p className="font-display text-xs font-bold tracking-[0.12em] text-[#84A7E8] uppercase">
                      Missão
                    </p>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#CBD5E1]">
                      Devolver confiança, leveza e autonomia para cuidar da saúde sem dietas
                      punitivas nem efeito sanfona.
                    </p>
                  </div>
                </div>
              </RevealBlock>
            </div>
          </div>
        </section>

        {/* SECÇÃO SERVIÇOS */}
        <section
          id="servicos"
          className="relative scroll-mt-20 overflow-hidden py-20 sm:py-28"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-1/2 h-[420px] w-[720px] -translate-x-1/2 rounded-full bg-[#1E3A6E]/15 blur-3xl"
          />

          <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <RevealBlock className="max-w-2xl">
              <p className="text-xs font-semibold tracking-[0.16em] text-[#84A7E8]">
                Serviços Clínicos
              </p>
              <h2 className="mt-3 font-display text-3xl font-bold leading-[1.1] tracking-[-0.025em] text-white text-balance sm:text-4xl lg:text-[2.75rem]">
                Três frentes integradas para uma transformação completa
              </h2>
              <p className="mt-4 text-[15px] leading-relaxed tracking-[0.01em] text-[#CBD5E1]">
                Um método estruturado em três dimensões que atuam em conjunto sobre o corpo, os
                hábitos e a mente.
              </p>
            </RevealBlock>

            <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-3">
              {SERVICES.map((service, index) => (
                <SpotlightServiceCard
                  key={service.numeral}
                  service={service}
                  delayMs={index * 110}
                />
              ))}
            </div>

            <RevealBlock delayMs={220}>
              <div className="mt-10 flex flex-col items-start justify-between gap-4 rounded-2xl border border-white/10 bg-[#0D121C]/80 p-6 backdrop-blur-xl sm:flex-row sm:items-center sm:px-8">
                <div>
                  <p className="font-display text-lg font-bold text-white">
                    Tem dúvidas sobre qual acompanhamento escolher?
                  </p>
                  <p className="mt-1 text-sm text-[#CBD5E1]">
                    Pergunte à Assistente Virtual sobre serviços, Protocolo 3D, rotina alimentar ou marcação.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setAssistantOpen(true)}
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-[#5E88D4]/45 bg-[#1E3A6E]/40 px-5 py-3 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-all duration-200 hover:border-[#84A7E8] hover:bg-[#1E3A6E]"
                >
                  <BotMessageSquare className="h-4 w-4 text-[#84A7E8]" />
                  <span>Perguntar à Assistente</span>
                </button>
              </div>
            </RevealBlock>
          </div>
        </section>

        {/* PROVA SOCIAL / RESULTADOS */}
        <section
          id="resultados"
          className="scroll-mt-20 border-t border-white/10 bg-[#0B0F18] py-20 sm:py-28"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <RevealBlock className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold tracking-[0.16em] text-[#84A7E8]">
                  Resultados &amp; Depoimentos
                </p>
                <h2 className="mt-3 font-display text-3xl font-bold leading-[1.1] tracking-[-0.025em] text-white text-balance sm:text-4xl lg:text-[2.75rem]">
                  Resultados reais construídos com consistência
                </h2>
              </div>

              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 self-start rounded-full border border-white/15 bg-[#1E3A6E]/35 px-5 py-3 text-sm font-semibold text-white whitespace-nowrap shrink-0 backdrop-blur-md transition-all duration-200 hover:border-[#5E88D4] hover:bg-[#1E3A6E] lg:self-auto"
              >
                <Instagram className="h-4 w-4" />
                <span>Ver mais no Instagram</span>
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </RevealBlock>

            <div
              role="tablist"
              aria-label="Filtrar resultados por categoria"
              className="mt-8 inline-flex flex-wrap gap-1 rounded-xl border border-white/10 bg-[#111726] p-1"
            >
              {RESULT_FILTERS.map((filter) => {
                const active = activeFilter === filter.id;
                return (
                  <button
                    key={filter.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveFilter(filter.id)}
                    className={`rounded-lg px-4 py-2 text-xs font-semibold whitespace-nowrap transition-all duration-200 ${
                      active
                        ? 'bg-[#1E3A6E] text-white shadow-sm'
                        : 'text-[#94A3B8] hover:text-white'
                    }`}
                  >
                    {filter.label}
                  </button>
                );
              })}
            </div>

            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:gap-8">
              {filteredResults.map((item, idx) => (
                <RevealBlock key={item.id} delayMs={idx * 90} className="h-full">
                  <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#0D121C]/90 backdrop-blur-xl shadow-[0_24px_60px_-22px_rgba(30,58,110,0.45),0_20px_50px_-24px_rgba(0,0,0,0.8)] transition-all duration-300 hover:-translate-y-1 hover:border-[#2A4E8E]/60">
                    <div className="relative aspect-square w-full overflow-hidden bg-[#090C12]">
                      <ResilientPhoto
                        src={item.image}
                        alt={item.imageAlt}
                        className="h-full w-full object-cover object-top transition-transform duration-500 hover:scale-[1.02]"
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-white/10"
                      />
                    </div>

                    <div className="flex flex-1 flex-col justify-between p-6">
                      <div>
                        <p className="text-xs font-semibold tracking-wide text-[#84A7E8]">
                          {item.categoryLabel}
                        </p>

                        <h3 className="mt-2 font-display text-xl font-bold tracking-tight text-white sm:text-2xl">
                          {item.title}
                        </h3>

                        <p className="mt-2.5 text-sm leading-[1.65] tracking-[0.01em] text-[#CBD5E1]">
                          {item.summary}
                        </p>
                      </div>

                      <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-3.5 text-xs text-[#94A3B8]">
                        <span className="font-semibold text-white">
                          {item.tag}
                        </span>
                        <a
                          href={getWhatsAppUrl(
                            `Olá Dra. Sara, vi os resultados do Protocolo 3D e gostaria de iniciar o meu acompanhamento.`
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-semibold text-[#84A7E8] transition-colors hover:text-white"
                        >
                          Quero começar →
                        </a>
                      </div>
                    </div>
                  </article>
                </RevealBlock>
              ))}
            </div>
          </div>
        </section>

        {/* SECÇÃO FINAL (CTA) COM FOTO DE FUNDO SUAVE */}
        <section id="contactos" className="scroll-mt-20 py-24 sm:py-32">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <RevealBlock>
              <div className="relative overflow-hidden rounded-3xl border border-white/12 bg-[#0D121C] p-8 text-center shadow-[0_32px_90px_-28px_rgba(30,58,110,0.55)] sm:p-16">
                <ResilientPhoto
                  src={IMAGES.heroNavyBlazer}
                  alt=""
                  className="cinema-photo-motion-subtle pointer-events-none absolute inset-0 h-full w-full object-cover object-top opacity-20"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#090C12]/90 via-[#090C12]/80 to-[#1E3A6E]/75 backdrop-blur-sm"
                />

                <p className="relative z-10 text-xs font-semibold tracking-[0.16em] text-[#84A7E8]">
                  Atendimento Pessoal
                </p>

                <h2 className="relative z-10 mx-auto mt-4 max-w-2xl font-display text-3xl font-bold leading-[1.08] tracking-[-0.03em] text-white text-balance sm:text-5xl">
                  Pronta para transformar a sua vida?
                </h2>

                <p className="relative z-10 mx-auto mt-4 max-w-xl text-[15px] leading-[1.7] tracking-[0.01em] text-[#D1D9E6] sm:text-base">
                  Envie uma mensagem para conversarmos sobre o seu momento e definir o plano mais
                  adequado aos seus objetivos. A Dra. Sara responde pessoalmente a cada contacto.
                </p>

                <div className="relative z-10 mt-8 flex justify-center">
                  <a
                    href={getWhatsAppUrl(
                      'Olá Dra. Sara, estou pronta para transformar a minha vida e gostaria de agendar uma consulta.'
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-3 rounded-full bg-[#1E3A6E] border border-white/20 px-8 py-4 text-sm font-semibold text-white whitespace-nowrap shadow-[0_18px_40px_-10px_rgba(30,58,110,0.9)] transition-all duration-200 hover:bg-[#274B8E] hover:-translate-y-0.5 sm:text-base"
                  >
                    <MessageCircle className="h-5 w-5 shrink-0" />
                    <span>Falar comigo pelo WhatsApp</span>
                  </a>
                </div>

                <p className="relative z-10 mt-4 text-xs font-medium text-[#94A3B8]">
                  Resposta pessoal da Dra. Sara · Atendimento online individualizado
                </p>
              </div>
            </RevealBlock>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="border-t border-white/10 bg-[#090C12] py-10 pb-36 sm:pb-14">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-4 sm:px-6 md:flex-row md:items-center lg:px-8">
          <div>
            <a
              href="#inicio"
              className="font-display text-xl font-bold tracking-tight text-white"
            >
              Dra. Sara
            </a>
            <p className="mt-1 text-xs text-[#94A3B8]">
              Nutrição · Comportamento Alimentar · Bem-estar
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-xs font-medium text-[#CBD5E1]">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="transition-colors hover:text-white"
              >
                {link.label}
              </a>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs text-[#94A3B8]">
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-semibold text-white transition-colors hover:text-[#84A7E8]"
            >
              <Instagram className="h-3.5 w-3.5" />
              <span>Instagram</span>
            </a>
            <span aria-hidden="true">·</span>
            <a
              href={THREADS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-white transition-colors hover:text-[#84A7E8]"
            >
              Threads
            </a>
            <span aria-hidden="true">·</span>
            <a
              href={LINKTREE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-white transition-colors hover:text-[#84A7E8]"
            >
              Linktree
            </a>
            <span aria-hidden="true">·</span>
            <span>© {new Date().getFullYear()} Dra. Sara</span>
          </div>
        </div>
      </footer>

      {/* ASSISTENTE VIRTUAL & WHATSAPP FLUTUANTE */}
      <SaraAssistant isOpen={assistantOpen} onOpenChange={setAssistantOpen} />
    </div>
  );
}
