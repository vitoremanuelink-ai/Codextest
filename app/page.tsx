import Link from "next/link";
import CopilotoDeVendasCard from "@/components/vendedor/CopilotoDeVendasCard";

export default function HomePage() {
  return (
    <main style={{ maxWidth: 980, margin: "0 auto", padding: "1rem" }}>
      <header style={{ marginBottom: "1rem" }}>
        <h1 style={{ margin: 0 }}>Demo • Copiloto de Vendas</h1>
        <p style={{ margin: "0.4rem 0 0", color: "#475569" }}>
          Interface simples para testar na prática. Você pode usar os botões de exemplo ou gerar com IA.
        </p>
        <p style={{ margin: "0.4rem 0 0" }}>
          <Link href="/painel-vendedor">Ir para Painel do Vendedor</Link>
        </p>
      </header>

      <CopilotoDeVendasCard />
    </main>
  );
}
