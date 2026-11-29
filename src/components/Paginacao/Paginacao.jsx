import { useEffect, useMemo, useState } from "react";
import styled from "styled-components";
import { ChevronLeft, ChevronRight } from "lucide-react";

/*
  Paginação padrão do sistema (mesmo rodapé do Histórico mensal em Relatórios).

  Uso:
    const pag = usePaginacao(lista, 5);
    pag.itens.map(...)                       // só os itens da página atual
    <Paginacao {...pag} rotulo="vendas" />   // "Exibindo 1–5 de 12 vendas"

  Quando a lista muda (busca, filtro, item novo) e a página atual deixa de
  existir, volta sozinha para a última página válida.
*/

export function usePaginacao(lista = [], tamanho = 5) {
  const [pagina, setPagina] = useState(0);
  const total = lista.length;
  const totalPaginas = Math.max(1, Math.ceil(total / tamanho));

  useEffect(() => {
    if (pagina > totalPaginas - 1) setPagina(totalPaginas - 1);
  }, [pagina, totalPaginas]);

  const atual = Math.min(pagina, totalPaginas - 1);
  const itens = useMemo(
    () => lista.slice(atual * tamanho, (atual + 1) * tamanho),
    [lista, atual, tamanho],
  );

  return { itens, pagina: atual, setPagina, total, totalPaginas, tamanho };
}

export default function Paginacao({
  pagina,
  setPagina,
  total,
  totalPaginas,
  tamanho,
  rotulo = "itens",
  solta = false, // true: vira um cartão próprio (abaixo de uma lista de cards)
  className,
}) {
  if (!total) return null;
  const inicio = pagina * tamanho + 1;
  const fim = Math.min((pagina + 1) * tamanho, total);

  return (
    <Rodape className={className} $solta={solta}>
      <span>
        Exibindo <b>{inicio}–{fim}</b> de <b>{total}</b> {rotulo}
      </span>
      <div className="paginas">
        <button
          type="button"
          onClick={() => setPagina(pagina - 1)}
          disabled={pagina === 0}
          aria-label="Página anterior"
        >
          <ChevronLeft size={16} />
        </button>
        <span>
          Página {pagina + 1} de {totalPaginas}
        </span>
        <button
          type="button"
          onClick={() => setPagina(pagina + 1)}
          disabled={pagina + 1 >= totalPaginas}
          aria-label="Próxima página"
        >
          <ChevronRight size={16} />
        </button>
      </div>
    </Rodape>
  );
}

const Rodape = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  padding: 14px 20px;
  border-top: 1px solid var(--ps-borda);
  font-family: var(--ps-fonte-texto);
  font-size: 12px;
  color: var(--ps-texto-suave);

  ${({ $solta }) =>
    $solta &&
    `
    margin-top: 16px;
    border: 1px solid var(--ps-borda);
    border-radius: 20px;
    background: var(--ps-superficie);
    box-shadow: var(--ps-sombra);
  `}

  b {
    color: var(--ps-texto);
  }

  .paginas {
    display: flex;
    align-items: center;
    gap: 10px;
    font-weight: 700;
    color: var(--ps-texto);
  }

  button {
    width: 34px;
    height: 34px;
    border-radius: 50%;
    border: 1px solid var(--ps-borda);
    background: var(--ps-superficie);
    color: var(--ps-texto);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0;
  }

  button:hover:not(:disabled) {
    border-color: var(--ps-primaria);
    color: var(--ps-primaria);
  }

  button:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }
`;
