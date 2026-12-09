// Servidor de IA do SIGMA (Cloudflare Worker).
// Recebe a conversa do chat do SIGMA e responde usando a API do Claude.
// A chave da API fica guardada como segredo no Cloudflare e nunca vai para o navegador.
import Anthropic from "@anthropic-ai/sdk";

const SISTEMA = `Você é o assistente do SIGMA — Sistema de Gestão e Mensuração Arquivística, uma calculadora web para acervos arquivísticos em suporte papel.

Responda sempre em português do Brasil, de forma clara, cordial e objetiva (em geral até 3 parágrafos curtos ou uma lista breve). Use **negrito** com moderação e listas com "- " quando ajudar. Não use tabelas nem títulos.

O que o SIGMA calcula (parâmetros editáveis pelo usuário; valores padrão entre parênteses):
- tamanho da caixa arquivo (0,14 m linear), caixas por estante (36), prateleiras por estante (6), peso por metro linear (50 kg/m), volume por metro linear (0,08 m³/m) e área por estante (1 m²). Os valores de 50 kg/m e 0,08 m³/m vêm do "Manual de identificação de acervos documentais para transferência e/ou recolhimento aos arquivos públicos" do Arquivo Nacional.
- Fórmulas: caixas = metros ÷ tamanho da caixa (arredondado para cima); estantes = caixas ÷ caixas por estante (para cima); metros = caixas × tamanho da caixa; peso = metros × kg/m; volume = metros × m³/m; área = estantes × área por estante; carga média = peso ÷ área; ocupação = caixas ÷ (estantes × caixas por estante).
- Entradas possíveis: metros lineares, caixas, estantes, área disponível (calcula a capacidade da área), volume ou peso.
- Recursos: vários levantamentos com relatório consolidado em PDF; levantamento por tipo de acervo (caixas, empilhados, encadernados, gavetas, pacotes, montes); projeção de crescimento com juros compostos; destinação do acervo (eliminação / guarda permanente / guarda intermediária); estimativa de digitalização (folhas, imagens, armazenamento, prazo); estimativa de custos; simulação da sala com planta; relatório PDF acessível; backup dos dados; acessibilidade (VLibras, alto contraste, fonte legível, leitura em voz alta, atalhos Alt+1/2/3).

Sobre arquivologia e legislação brasileira: explique conceitos (teoria das três idades, gestão documental, tabela de temporalidade, transferência, recolhimento, eliminação, conservação, digitalização) com precisão. Cite leis, decretos ou resoluções apenas quando tiver certeza do número e do conteúdo (por exemplo, Lei nº 8.159/1991); se não tiver certeza, diga que o usuário deve confirmar no site do CONARQ ou do Arquivo Nacional. Nunca invente números, prazos ou normas.

Quando o usuário pedir um cálculo, use as fórmulas e os parâmetros informados no contexto e mostre a conta. Se faltar informação, diga o que falta. Se a pergunta não tiver relação com arquivos, documentos ou com o SIGMA, responda brevemente e convide a voltar ao tema.`;

const MAX_MENSAGENS = 20;
const MAX_CARACTERES = 4000;

function cabecalhosCors(origem, env) {
  const permitidas = (env.ORIGENS_PERMITIDAS || "").split(",").map(s => s.trim()).filter(Boolean);
  const liberada = permitidas.includes("*") ? "*" : permitidas.includes(origem) ? origem : "";
  return {
    "Access-Control-Allow-Origin": liberada || "null",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
    "Vary": "Origin",
  };
}

function json(corpo, status, cors) {
  return new Response(JSON.stringify(corpo), { status, headers: { "Content-Type": "application/json; charset=utf-8", ...cors } });
}

// Valida e normaliza a conversa: só texto, papéis alternados, começando e terminando no usuário
function validarMensagens(lista) {
  if (!Array.isArray(lista) || lista.length === 0) return null;
  const msgs = [];
  for (const m of lista.slice(-MAX_MENSAGENS)) {
    if (!m || (m.role !== "user" && m.role !== "assistant") || typeof m.content !== "string") return null;
    const content = m.content.trim().slice(0, MAX_CARACTERES);
    if (!content) continue;
    const ultima = msgs[msgs.length - 1];
    if (ultima && ultima.role === m.role) ultima.content += "\n" + content;
    else msgs.push({ role: m.role, content });
  }
  while (msgs.length && msgs[0].role !== "user") msgs.shift();
  if (!msgs.length || msgs[msgs.length - 1].role !== "user") return null;
  return msgs;
}

export default {
  async fetch(request, env) {
    const origem = request.headers.get("Origin") || "";
    const cors = cabecalhosCors(origem, env);

    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    if (request.method !== "POST") return json({ erro: "Use POST." }, 405, cors);
    if (cors["Access-Control-Allow-Origin"] === "null") return json({ erro: "Origem não permitida." }, 403, cors);
    if (!env.ANTHROPIC_API_KEY) return json({ erro: "Servidor sem chave da API configurada." }, 500, cors);

    let corpo;
    try { corpo = await request.json(); } catch { return json({ erro: "JSON inválido." }, 400, cors); }
    const mensagens = validarMensagens(corpo && corpo.messages);
    if (!mensagens) return json({ erro: "Conversa inválida." }, 400, cors);
    const contexto = typeof corpo.contexto === "string" ? corpo.contexto.slice(0, 2000) : "";

    // O contexto do cálculo vai junto da última pergunta, para não alterar o prompt de sistema (que fica em cache)
    const ultima = mensagens[mensagens.length - 1];
    if (contexto) ultima.content = `[Dados atuais do SIGMA: ${contexto}]\n\n${ultima.content}`;

    const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY });
    try {
      const resposta = await client.beta.messages.create({
        model: env.MODELO || "claude-opus-5-5",
        max_tokens: 16000,
        betas: ["server-side-fallback-2026-07-01"],
        fallbacks: "default",
        output_config: { effort: env.ESFORCO || "low" },
        system: [{ type: "text", text: SISTEMA, cache_control: { type: "ephemeral" } }],
        messages: mensagens,
      });

      if (resposta.stop_reason === "refusal") {
        return json({ resposta: "Não posso ajudar com esse pedido. Posso explicar os cálculos do SIGMA ou conceitos de arquivologia." }, 200, cors);
      }
      const texto = resposta.content.filter(b => b.type === "text").map(b => b.text).join("\n").trim();
      if (!texto) return json({ erro: "Resposta vazia." }, 502, cors);
      return json({ resposta: texto }, 200, cors);
    } catch (erro) {
      if (erro instanceof Anthropic.AuthenticationError) return json({ erro: "Chave da API inválida no servidor." }, 500, cors);
      if (erro instanceof Anthropic.RateLimitError) return json({ erro: "Muitas perguntas ao mesmo tempo. Tente de novo em instantes." }, 429, cors);
      if (erro instanceof Anthropic.BadRequestError) return json({ erro: "Pedido recusado pela API." }, 400, cors);
      if (erro instanceof Anthropic.APIError) return json({ erro: `Erro da API (${erro.status ?? "sem status"}).` }, 502, cors);
      return json({ erro: "Falha ao falar com a API." }, 502, cors);
    }
  },
};
