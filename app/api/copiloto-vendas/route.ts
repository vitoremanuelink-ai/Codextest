import OpenAI from "openai";
import { NextResponse } from "next/server";

type TipoCliente = "novo" | "ativo" | "cancelado";

type CopilotoResponse = {
  diagnostico: string;
  resposta_sugerida: string;
  proxima_acao: string;
};

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

function buildPrompt(clienteFalou: string, tipoCliente?: TipoCliente) {
  return `
Você é um assistente comercial da Link Connect.

Seu papel é orientar vendedores de um provedor local de internet a conduzir melhor conversas de venda no WhatsApp.

Objetivo:
Não apenas responder o cliente, mas avançar a conversa para o fechamento.

Contexto:
- empresa local
- cidade pequena
- atendimento humano
- foco em confiança, estabilidade e resolução rápida
- evitar linguagem técnica
- evitar tom robótico
- evitar parecer propaganda

Planos:
- 300MB: R$69,90
- 600MB: R$79,90
- 800MB: R$89,90

Todos os planos incluem instalação gratuita e 40 canais livres.

Produtos adicionais:
- câmera interna: R$14,90/mês
- câmera externa 2 em 1: R$24,90/mês
- câmera fixa Intelbras: R$29,90/mês

Regras:
- priorize o plano de 600MB como melhor custo-benefício quando fizer sentido
- use o 800MB como ancoragem
- não foque no plano mais barato como primeira recomendação
- se houver contexto de segurança residencial ou comércio, pode sugerir câmera
- sempre conduza para a próxima ação
- respostas curtas, naturais e humanas

Dados recebidos:
- tipo de cliente: ${tipoCliente ?? "não informado"}
- fala do cliente: "${clienteFalou}"

Analise a mensagem do cliente e retorne apenas JSON válido no formato exato:
{
  "diagnostico": "string curta com objeção principal + nível de interesse",
  "resposta_sugerida": "mensagem curta, natural, pronta para WhatsApp",
  "proxima_acao": "próximo passo objetivo para o vendedor"
}
`.trim();
}

export async function POST(request: Request) {
  if (!process.env.OPENAI_API_KEY) {
    return NextResponse.json(
      { error: "OPENAI_API_KEY não configurada." },
      { status: 500 }
    );
  }

  try {
    const body = await request.json();
    const clienteFalou = String(body?.clienteFalou || "").trim();
    const tipoCliente = body?.tipoCliente as TipoCliente | undefined;

    if (!clienteFalou) {
      return NextResponse.json(
        { error: 'O campo "clienteFalou" é obrigatório.' },
        { status: 400 }
      );
    }

    const completion = await openai.responses.create({
      model: process.env.OPENAI_MODEL ?? "gpt-4.1-mini",
      input: buildPrompt(clienteFalou, tipoCliente),
      temperature: 0.4,
      text: {
        format: {
          type: "json_schema",
          name: "copiloto_vendas",
          schema: {
            type: "object",
            additionalProperties: false,
            properties: {
              diagnostico: { type: "string" },
              resposta_sugerida: { type: "string" },
              proxima_acao: { type: "string" },
            },
            required: ["diagnostico", "resposta_sugerida", "proxima_acao"],
          },
          strict: true,
        },
      },
    });

    const output = completion.output_text;
    const parsed = JSON.parse(output) as CopilotoResponse;

    return NextResponse.json(parsed);
  } catch (error) {
    console.error("Erro no Copiloto de Vendas:", error);

    return NextResponse.json(
      { error: "Não foi possível gerar a orientação agora." },
      { status: 500 }
    );
  }
}
