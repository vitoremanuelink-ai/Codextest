"use client";

import { FormEvent, useState } from "react";
import styles from "./CopilotoDeVendasCard.module.css";

type TipoCliente = "novo" | "ativo" | "cancelado" | "";

type CopilotoResponse = {
  diagnostico: string;
  resposta_sugerida: string;
  proxima_acao: string;
};

export default function CopilotoDeVendasCard() {
  const [clienteFalou, setClienteFalou] = useState("");
  const [tipoCliente, setTipoCliente] = useState<TipoCliente>("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [feedbackCopia, setFeedbackCopia] = useState("");
  const [resultado, setResultado] = useState<CopilotoResponse | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setFeedbackCopia("");

    if (!clienteFalou.trim()) {
      setResultado(null);
      setError("Me conta primeiro o que o cliente falou para eu te orientar melhor 🙂");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/copiloto-vendas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clienteFalou,
          tipoCliente: tipoCliente || undefined,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data?.error || "Não consegui gerar a orientação agora. Tenta de novo em instantes."
        );
      }

      setResultado(data);
    } catch (err) {
      setResultado(null);
      const message =
        err instanceof Error
          ? err.message
          : "Aconteceu um imprevisto. Tenta novamente em alguns segundos.";
      setError(message);
    } finally {
      setLoading(false);
    }
  }

  async function copiarRespostaSugerida() {
    if (!resultado?.resposta_sugerida) return;

    try {
      await navigator.clipboard.writeText(resultado.resposta_sugerida);
      setFeedbackCopia("Resposta copiada!");
      setTimeout(() => setFeedbackCopia(""), 2000);
    } catch {
      setFeedbackCopia("Não consegui copiar automaticamente. Segura e copia manualmente.");
    }
  }

  function carregarExemplo() {
    setClienteFalou("Tá caro, eu só uso pra celular e TV. Será que compensa mesmo?");
    setTipoCliente("novo");
    setError("");
    setFeedbackCopia("");
  }

  function verExemploPronto() {
    setResultado({
      diagnostico: "Objeção de preço com interesse médio. Cliente compara valor e utilidade no dia a dia.",
      resposta_sugerida:
        "Te entendo 🙂 Aqui o plano de 600MB costuma compensar mais pelo custo-benefício e estabilidade no uso da casa toda. E já entra com instalação grátis + 40 canais livres.",
      proxima_acao: "Perguntar quantas pessoas usam a internet na casa e oferecer fechamento no plano de 600MB.",
    });
    setError("");
    setFeedbackCopia("");
  }

  return (
    <section className={styles.card}>
      <header className={styles.header}>
        <h2>Copiloto de Vendas</h2>
        <p>Receba uma orientação rápida para conduzir a conversa com o cliente.</p>
      </header>

      <form onSubmit={handleSubmit} className={styles.form}>
        <label className={styles.label}>
          O que o cliente falou?
          <textarea
            value={clienteFalou}
            onChange={(e) => setClienteFalou(e.target.value)}
            placeholder="Ex: Tá caro e não sei se preciso de tanta internet..."
            rows={5}
            className={styles.field}
          />
        </label>

        <label className={styles.label}>
          Tipo de cliente (opcional)
          <select
            value={tipoCliente}
            onChange={(e) => setTipoCliente(e.target.value as TipoCliente)}
            className={styles.field}
          >
            <option value="">Selecione</option>
            <option value="novo">novo</option>
            <option value="ativo">ativo</option>
            <option value="cancelado">cancelado</option>
          </select>
        </label>

        <div className={styles.actions}>
          <button type="button" onClick={carregarExemplo} className={styles.secondaryButton}>
            Carregar exemplo
          </button>
          <button type="button" onClick={verExemploPronto} className={styles.secondaryButton}>
            Ver resultado exemplo
          </button>
          <button type="submit" disabled={loading} className={styles.submit}>
            {loading ? "Gerando orientação..." : "Gerar orientação"}
          </button>
        </div>
      </form>

      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}

      {resultado && (
        <div className={styles.resultGrid}>
          <article className={styles.resultCard}>
            <h3>Diagnóstico</h3>
            <p>{resultado.diagnostico}</p>
          </article>

          <article className={styles.resultCard}>
            <div className={styles.titleRow}>
              <h3>Resposta sugerida</h3>
              <button type="button" onClick={copiarRespostaSugerida} className={styles.copyButton}>
                Copiar
              </button>
            </div>
            <p className={styles.copyText}>{resultado.resposta_sugerida}</p>
            {feedbackCopia && <small className={styles.copyFeedback}>{feedbackCopia}</small>}
          </article>

          <article className={styles.resultCard}>
            <h3>Próxima ação</h3>
            <p>{resultado.proxima_acao}</p>
          </article>
        </div>
      )}
    </section>
  );
}
