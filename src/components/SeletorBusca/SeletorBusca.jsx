import { useEffect, useMemo, useRef, useState } from "react";
import styled from "styled-components";
import { Search, Check } from "lucide-react";

/*
  Lista de escolha padrão do sistema (substitui o <select> do navegador).
    - clique abre um painel com a lista (e campo de busca, se comBusca)
    - setas ↑ ↓ andam na lista, Enter escolhe, Esc fecha
    - o painel fica "solto" na tela, então o modal não corta a lista

  Uso:
    <SeletorBusca
      texto="Tipo de serviço *"
      valor={tipo}
      aoMudar={setTipo}
      opcoes={[{ valor: "BANHO", titulo: "Banho", subtitulo: "opcional" }]}
      Icone={Scissors}
    />
*/

const semAcento = (t) =>
  String(t ?? "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();

export default function SeletorBusca({
  texto,
  valor,
  aoMudar,
  opcoes = [],
  placeholder = "Selecione...",
  Icone = null, // ícone de cada item (opcional; sem ele a lista mostra só os nomes)
  comBusca = true,
  ordenar = false, // true: ordem alfabética
  textoBusca = "Buscar...",
  nomeItens = ["item", "itens"], // rodapé: "3 de 9 itens"
  vazio = "Nada encontrado.",
  erro = false, // borda vermelha quando o campo é obrigatório e está vazio
  id,
  compacto = false, // campo mais baixo (barras de filtro)
  className,
}) {
  const [aberto, setAberto] = useState(false);
  const [busca, setBusca] = useState("");
  const [destaque, setDestaque] = useState(0);
  const caixa = useRef(null);
  const campoBusca = useRef(null);
  const lista = useRef(null);
  const gatilho = useRef(null);
  const painel = useRef(null);
  // o painel fica "solto" na tela (position: fixed) para o modal não cortar a lista
  const [posicao, setPosicao] = useState(null);

  const ordenadas = useMemo(
    () => (ordenar ? [...opcoes].sort((a, b) => a.titulo.localeCompare(b.titulo, "pt-BR")) : opcoes),
    [opcoes, ordenar],
  );

  const filtradas = useMemo(() => {
    const termo = semAcento(busca.trim());
    if (!termo) return ordenadas;
    return ordenadas.filter((o) =>
      [o.titulo, o.subtitulo].some((v) => semAcento(v).includes(termo)),
    );
  }, [ordenadas, busca]);

  const escolhida = opcoes.find((o) => String(o.valor) === String(valor));

  // calcula onde o painel aparece: embaixo do campo, ou em cima se não couber
  useEffect(() => {
    if (!aberto) return;
    const ALTURA = comBusca ? 360 : 300;
    const medir = () => {
      const r = gatilho.current?.getBoundingClientRect();
      if (!r) return;
      const cabeEmbaixo = window.innerHeight - r.bottom >= ALTURA + 12 || r.top < ALTURA;
      setPosicao({
        left: r.left,
        width: r.width,
        ...(cabeEmbaixo ? { top: r.bottom + 6 } : { bottom: window.innerHeight - r.top + 6 }),
      });
    };
    medir();
    window.addEventListener("resize", medir);
    window.addEventListener("scroll", medir, true); // inclusive a rolagem de dentro do modal
    return () => {
      window.removeEventListener("resize", medir);
      window.removeEventListener("scroll", medir, true);
    };
  }, [aberto]);

  // fecha ao clicar fora
  useEffect(() => {
    if (!aberto) return;
    const fora = (e) => {
      if (caixa.current && !caixa.current.contains(e.target)) setAberto(false);
    };
    document.addEventListener("mousedown", fora);
    return () => document.removeEventListener("mousedown", fora);
  }, [aberto]);

  // ao abrir: limpa a busca, foca o campo e destaca o pet já escolhido
  useEffect(() => {
    if (!aberto) return;
    setBusca("");
    const i = ordenadas.findIndex((o) => String(o.valor) === String(valor));
    setDestaque(i >= 0 ? i : 0);
    // sem busca, o foco vai para a lista para as setas funcionarem
    setTimeout(() => (comBusca ? campoBusca.current : lista.current)?.focus(), 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aberto]);

  // mantém o item destacado visível ao usar as setas
  useEffect(() => {
    lista.current?.querySelector(`[data-indice="${destaque}"]`)?.scrollIntoView({ block: "nearest" });
  }, [destaque, aberto]);

  function escolher(o) {
    aoMudar(String(o.valor));
    setAberto(false);
  }

  function teclas(e) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setDestaque((i) => Math.min(i + 1, filtradas.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setDestaque((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (filtradas[destaque]) escolher(filtradas[destaque]);
    } else if (e.key === "Escape") {
      e.stopPropagation();
      setAberto(false);
    }
  }

  return (
    <Caixa ref={caixa} className={className} $compacto={compacto}>
      {texto && <label className="form-label">{texto}</label>}

      <button
        ref={gatilho}
        type="button"
        id={id}
        className={`form-select gatilho${aberto ? " aberto" : ""}`}
        style={erro ? { borderColor: "#e5534b" } : undefined}
        onClick={() => setAberto((a) => !a)}
        aria-haspopup="listbox"
        aria-expanded={aberto}
      >
        {escolhida ? (
          <span className="escolhido">
            <strong>{escolhida.titulo}</strong>
            {escolhida.subtitulo && <span>{escolhida.subtitulo}</span>}
          </span>
        ) : (
          <span className="placeholder-texto">{placeholder}</span>
        )}
      </button>

      {aberto && posicao && (
        <Painel ref={painel} style={posicao}>
          {comBusca && (
            <label className="busca">
              <Search size={15} />
              <input
                ref={campoBusca}
                type="text"
                value={busca}
                onChange={(e) => {
                  setBusca(e.target.value);
                  setDestaque(0);
                }}
                onKeyDown={teclas}
                placeholder={textoBusca}
                aria-label={textoBusca}
              />
            </label>
          )}

          <ul
            ref={lista}
            role="listbox"
            aria-label={texto || placeholder}
            tabIndex={comBusca ? undefined : -1}
            onKeyDown={comBusca ? undefined : teclas}
          >
            {filtradas.length === 0 && <li className="vazio">{vazio}</li>}
            {filtradas.map((o, i) => {
              const selecionado = String(o.valor) === String(valor);
              return (
                <li
                  key={o.valor}
                  data-indice={i}
                  role="option"
                  aria-selected={selecionado}
                  className={`${i === destaque ? "destaque" : ""}${selecionado ? " selecionado" : ""}`}
                  onMouseEnter={() => setDestaque(i)}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => escolher(o)}
                >
                  {Icone && (
                    <span className="icone" aria-hidden="true">
                      <Icone size={15} />
                    </span>
                  )}
                  <span className="textos">
                    <strong>{o.titulo}</strong>
                    {o.subtitulo && <span>{o.subtitulo}</span>}
                  </span>
                  {selecionado && <Check size={16} className="check" />}
                </li>
              );
            })}
          </ul>

          {/* contagem só nas listas com busca (nas curtas não precisa) */}
          {comBusca && (
            <div className="rodape">
              {filtradas.length} de {opcoes.length} {opcoes.length === 1 ? nomeItens[0] : nomeItens[1]}
            </div>
          )}
        </Painel>
      )}
    </Caixa>
  );
}

const Caixa = styled.div`
  position: relative;

  .gatilho {
    text-align: left;
    min-height: 38px;
    cursor: pointer;
    ${({ $compacto }) =>
      $compacto &&
      `
      min-height: 38px !important;
      height: 38px;
      font-size: 13px !important;
      font-weight: 600;
      padding-top: 0;
      padding-bottom: 0;
    `}
  }

  .gatilho.aberto {
    border-color: #86b7fe;
    box-shadow: 0 0 0 0.25rem rgba(13, 110, 253, 0.25);
  }

  .escolhido {
    display: flex;
    align-items: baseline;
    gap: 8px;
    min-width: 0;

    strong {
      font-weight: 600;
    }

    span {
      font-size: 0.85rem;
      color: var(--bs-secondary-color, #6c757d);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
  }

  .placeholder-texto {
    color: var(--bs-secondary-color, #6c757d);
  }
`;

const Painel = styled.div`
  position: fixed; /* top/left/width vêm do cálculo acima */
  z-index: 2000;
  border: 1px solid var(--bs-border-color, #dee2e6);
  border-radius: 12px;
  background: var(--bs-body-bg, #fff);
  box-shadow: 0 12px 32px rgba(15, 23, 42, 0.18);
  overflow: hidden;

  .busca {
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 0;
    padding: 10px 12px;
    border-bottom: 1px solid var(--bs-border-color, #dee2e6);
    color: var(--bs-secondary-color, #6c757d);

    input {
      flex: 1;
      min-width: 0;
      border: none;
      outline: none;
      background: transparent;
      color: var(--bs-body-color, #212529);
      font-size: 0.92rem;
    }
  }

  ul {
    list-style: none;
    margin: 0;
    padding: 6px;
    max-height: 248px; /* ~5 pets; o resto fica na rolagem */
    overflow-y: auto;
    outline: none;
    scrollbar-width: thin;
  }

  li {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 8px 10px;
    border-radius: 8px;
    cursor: pointer;
  }

  li.destaque {
    background: var(--bs-tertiary-bg, #f1f5f9);
  }

  li.selecionado .textos strong,
  li.selecionado .check {
    color: var(--ps-primaria, #1d5bf0);
  }

  .icone {
    flex-shrink: 0;
    width: 30px;
    height: 30px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    background: var(--ps-destaque-clara, #fdeee0);
    color: var(--ps-destaque, #e8731a);
  }

  .textos {
    flex: 1;
    min-width: 0;
    line-height: 1.25;

    strong {
      display: block;
      font-size: 0.92rem;
      font-weight: 600;
    }

    span {
      display: block;
      font-size: 0.8rem;
      color: var(--bs-secondary-color, #6c757d);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
  }

  .check {
    flex-shrink: 0;
  }

  .vazio {
    justify-content: center;
    padding: 18px 10px;
    color: var(--bs-secondary-color, #6c757d);
    cursor: default;
  }

  .rodape {
    padding: 8px 14px;
    border-top: 1px solid var(--bs-border-color, #dee2e6);
    font-size: 0.75rem;
    color: var(--bs-secondary-color, #6c757d);
  }
`;
