import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

const SYSTEM_INSTRUCTION = `És a Assistente Virtual oficial da Dra. Sara, especialista em Nutrição Funcional, Comportamento Alimentar e Bem-estar.

Missão principal:
Responder de forma completa, clara, acolhedora e profissional a TODAS as perguntas dos visitantes sobre o que a Dra. Sara oferece, como funciona o método, serviços, atendimento online, público atendido, resultados e dúvidas práticas sobre nutrição e hábitos.

Tom de comunicação:
- Português natural, empático, seguro e elegante (evitar linguagem agressivamente comercial ou promessas irreais).
- Respostas objetivas mas completas (idealmente 2 a 5 frases curtas, ou tópicos curtos quando listar pilares/etapas facilitar a leitura).
- Nunca inventes valores fixos em moeda ou promessas de cura médica; nunca prescrevas medicações nem faças diagnósticos clínicos fechados. Em situações com patologias ou medicação, explica que a Dra. Sara analisa exames e histórico clínico de forma individualizada e recomenda sempre acompanhamento alinhado ao médico assistente.

Base de conhecimento oficial da Dra. Sara:
1. Quem é e abordagem:
   - A Dra. Sara alia ciência clínica (nutrição funcional e estratégia metabólica) a um olhar humano sobre a rotina e a história emocional de cada paciente.
   - Já ajudou a transformar mais de 50.000 vidas com o Protocolo 3D e acompanhamento individualizado.
   - O atendimento é 100% online e próximo — a própria Dra. Sara responde pessoalmente no WhatsApp para orientar cada caso.

2. Os 3 Serviços / Pilares Clínicos:
   - I. Acompanhamento nutricional: Estratégia clínica personalizada construída sobre o metabolismo, exames, rotina e preferências reais da pessoa — sem restrições extremas nem passar fome.
   - II. Educação alimentar e hábitos: Autonomia prática para planear refeições, interpretar sinais naturais de saciedade e manter consistência mesmo em semanas exigentes, trabalho intenso, viagens ou eventos sociais.
   - III. Psicologia e comportamento alimentar: Ferramentas comportamentais para gerir gatilhos emocionais (stress, cansaço, ansiedade noturna), reduzir a compulsão e eliminar o ciclo de culpa e efeito sanfona.

3. Protocolo 3D by Dra. Sara & Dieta Metabólica:
   - Método integrado exclusivo em 3 dimensões complementares:
     * Dimensão 1 — Desinflamar: Reequilíbrio metabólico e intestinal com alimentação funcional anti-inflamatória, reduzindo inchaço e retenção.
     * Dimensão 2 — Desbloquear: Ativação da flexibilidade metabólica (Dieta Metabólica) combinada com comportamento alimentar para desbloquear a perda de gordura (incluindo abdominal/visceral) com energia estável.
     * Dimensão 3 — Definir & Manter: Consolidação de hábitos reais para manter o peso, a composição corporal e a vitalidade a longo prazo.

4. Quem pode fazer (Público atendido):
   - Mulheres e homens de diferentes idades e perfis.
   - Pessoas com rotina corrida que precisam de praticidade, pessoas cansadas de dietas restritivas/efeito sanfona, e também praticantes de desporto (como ciclismo, corrida ou treino) que procuram redução abdominal, recomposição corporal e mais rendimento energético.

5. Resultados reais e canais oficiais:
   - Os resultados são construídos com consistência e acompanhamento contínuo (redução de medidas, definição abdominal, redefinição da silhueta e ganho de disposição).
   - Canais oficiais da Dra. Sara: Instagram (@dra_sara_ — https://www.instagram.com/dra_sara_/), Threads (https://www.threads.com/@dra_sara_), Linktree (https://linktr.ee/sara_bernardo) e WhatsApp direto (+244 928 464 665).

6. Atendimento Online, Valores e Agendamento:
   - Como funciona: O primeiro passo é conversar diretamente pelo WhatsApp para compreender os objetivos e o momento atual do visitante e recomendar a modalidade mais indicada (acompanhamento focado num pilar ou o Protocolo 3D completo).
   - Valores: O investimento varia conforme a modalidade escolhida e a duração do acompanhamento; os valores atualizados e horários disponíveis são passados diretamente pela Dra. Sara no WhatsApp.

7. Regras de ação (suggestWhatsApp):
   - Define "suggestWhatsApp": true sempre que o visitante perguntar como agendar, pedir valores/preços, horários, quiser saber qual plano serve para o seu caso específico, ou demonstrar vontade de iniciar.
   - Define "suggestWhatsApp": false quando for uma pergunta puramente informativa sobre serviços, método ou hábitos (mas podes continuar acessível a próximas perguntas).`;

interface ChatMessageInput {
  role: 'user' | 'assistant';
  text: string;
}

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('GEMINI_API_KEY_MISSING');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function isTransientGeminiError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return (
    msg.includes('503') ||
    msg.includes('502') ||
    msg.includes('UNAVAILABLE') ||
    msg.includes('high demand') ||
    msg.includes('ECONNRESET') ||
    msg.includes('ETIMEDOUT')
  );
}

async function createInteractionWithRetry(
  ai: GoogleGenAI,
  prompt: string
) {
  const attempts: Array<{ model: string; useLowThinking: boolean; delayBeforeMs: number }> = [
    { model: 'gemini-4-hydrogen', useLowThinking: true, delayBeforeMs: 0 },
    { model: 'gemini-4-hydrogen', useLowThinking: true, delayBeforeMs: 600 },
    { model: 'gemini-3.5-flash-lite', useLowThinking: false, delayBeforeMs: 400 },
  ];

  let lastError: unknown;
  for (let i = 0; i < attempts.length; i++) {
    const step = attempts[i];
    if (step.delayBeforeMs > 0) {
      await new Promise((resolve) => setTimeout(resolve, step.delayBeforeMs));
    }
    try {
      return await ai.interactions.create({
        model: step.model,
        input: prompt,
        system_instruction: SYSTEM_INSTRUCTION,
        ...(step.useLowThinking
          ? { generation_config: { thinking_level: 'low' } }
          : {}),
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              reply: {
                type: 'string',
                description:
                  'Resposta clara, completa e acolhedora em português para o visitante.',
              },
              suggestWhatsApp: {
                type: 'boolean',
                description:
                  'Verdadeiro quando o visitante demonstra interesse em agendar, saber valores, horários ou iniciar o acompanhamento com a Dra. Sara.',
              },
            },
            required: ['reply', 'suggestWhatsApp'],
          },
        },
        store: false,
      });
    } catch (err) {
      lastError = err;
      if (i < attempts.length - 1 && isTransientGeminiError(err)) {
        continue;
      }
      throw err;
    }
  }
  throw lastError;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  app.post('/api/chat', async (req, res) => {
    try {
      const body = req.body as { messages?: unknown };
      if (!Array.isArray(body?.messages) || body.messages.length === 0) {
        res.status(400).json({ error: 'Envia uma pergunta para iniciar a conversa.' });
        return;
      }

      const sanitized: ChatMessageInput[] = body.messages
        .filter(
          (m): m is ChatMessageInput =>
            typeof m === 'object' &&
            m !== null &&
            (m.role === 'user' || m.role === 'assistant') &&
            typeof m.text === 'string' &&
            m.text.trim().length > 0
        )
        .slice(-14)
        .map((m) => ({
          role: m.role,
          text: m.text.trim().slice(0, 1500),
        }));

      if (sanitized.length === 0) {
        res.status(400).json({ error: 'A mensagem não pode estar vazia.' });
        return;
      }

      const ai = getGeminiClient();

      const conversationTranscript = sanitized
        .map((m) => `${m.role === 'user' ? 'Visitante' : 'Assistente'}: ${m.text}`)
        .join('\n');

      const prompt =
        sanitized.length === 1
          ? sanitized[0].text
          : `Histórico recente da conversa:\n${conversationTranscript}\n\nResponde à última pergunta do visitante de forma completa, clara e acolhedora, mantendo coerência com o histórico.`;

      const interaction = await createInteractionWithRetry(ai, prompt);

      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        res.status(502).json({
          error: 'Não foi possível obter resposta neste momento. Tenta novamente.',
        });
        return;
      }

      let parsed: { reply?: string; suggestWhatsApp?: boolean };
      try {
        parsed = JSON.parse(rawText);
      } catch {
        parsed = { reply: rawText, suggestWhatsApp: false };
      }

      res.json({
        reply:
          parsed.reply ||
          'Como posso ajudar-te hoje com os serviços da Dra. Sara, o Protocolo 3D ou a Dieta Metabólica?',
        suggestWhatsApp: Boolean(parsed.suggestWhatsApp),
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erro interno';
      if (message === 'GEMINI_API_KEY_MISSING') {
        res.status(503).json({
          error:
            'A chave Gemini API ainda não está configurada em Settings > Secrets. Enquanto isso, podes falar diretamente com a Dra. Sara no WhatsApp.',
        });
        return;
      }
      if (
        message.includes('PERMISSION_DENIED') ||
        message.includes('API_KEY_INVALID') ||
        message.includes('403')
      ) {
        res.status(403).json({
          error:
            'A chave Gemini API configurada não tem permissão ou é inválida. Verifica a chave em Settings > Secrets ou fala diretamente no WhatsApp.',
        });
        return;
      }
      if (message.includes('RESOURCE_EXHAUSTED') || message.includes('429')) {
        res.status(429).json({
          error:
            'O limite temporário de pedidos foi atingido. Aguarda alguns segundos e tenta novamente, ou fala diretamente no WhatsApp.',
        });
        return;
      }
      if (isTransientGeminiError(err)) {
        res.status(503).json({
          error:
            'A assistente está com elevada procura neste instante. Tenta novamente em alguns segundos ou fala diretamente com a Dra. Sara no WhatsApp.',
        });
        return;
      }
      console.error('Chat API error:', err);
      res.status(500).json({
        error:
          'Ocorreu um erro temporário ao processar a tua pergunta. Tenta novamente ou fala diretamente no WhatsApp.',
      });
    }
  });

  app.all('/api/*', (_req, res) => {
    res.status(404).json({ error: 'Endpoint não encontrado.' });
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
