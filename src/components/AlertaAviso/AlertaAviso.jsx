export default function AlertaAviso({
  titulo,
  itens = [],
  // cores no tema.css: laranja no modo claro, o mesmo amarelo do Dashboard no modo escuro
  corIcone = "var(--alerta-icone)",
  corTitulo = "var(--alerta-titulo)",
  corItens = "var(--alerta-itens)",
  fundo = "var(--alerta-fundo)",
  borda = "var(--alerta-borda)",
}) {
  if (itens.length === 0) return null;

  return (
    <div
      className="position-relative overflow-hidden rounded d-flex align-items-start gap-2 p-3 mb-3"
      style={{ backgroundColor: fundo, border: `1px solid ${borda}` }}
    >
      <i className="bi bi-exclamation-triangle ms-1" style={{ color: corIcone }}></i>
      <div>
        <strong style={{ color: corTitulo }}>{titulo}</strong>
        <div className="small" style={{ color: corItens }}>
          {itens.join(", ")}
        </div>
      </div>
    </div>
  );
}