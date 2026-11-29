import { useEffect, useRef, useState } from "react";
import styled from "styled-components";
import { ChevronLeft, ChevronRight, CalendarDays } from "lucide-react";

/*
  Escolha de data com calendário (substitui o <input type="date"> do navegador),
  no mesmo painel redondo do SeletorBusca.

  <SeletorData texto="Data *" valor="2026-11-29" aoMudar={setData} />
  valor e aoMudar usam o formato "AAAA-MM-DD", igual ao input de data.
*/

const MESES = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro",
];
const SEMANA = ["D", "S", "T", "Q", "Q", "S", "S"];

const doisDigitos = (n) => String(n).padStart(2, "0");
const paraTexto = (d) => `${d.getFullYear()}-${doisDigitos(d.getMonth() + 1)}-${doisDigitos(d.getDate())}`;
const lerData = (texto) => {
  const [a, m, d] = String(texto ?? "").split("-").map(Number);
  return a && m && d ? new Date(a, m - 1, d) : null;
};

export default function SeletorData({ texto, valor, aoMudar, placeholder = "dd/mm/aaaa", erro = false }) {
  const escolhida = lerData(valor);
  const hoje = new Date();
  const [aberto, setAberto] = useState(false);
  const [mesVisto, setMesVisto] = useState(() => {
    const base = escolhida ?? hoje;
    return new Date(base.getFullYear(), base.getMonth(), 1);
  });
  const [posicao, setPosicao] = useState(null);
  const caixa = useRef(null);
  const gatilho = useRef(null);

  // ao abrir, mostra o mês da data escolhida (ou o mês atual)
  useEffect(() => {
    if (!aberto) return;
    const base = lerData(valor) ?? new Date();
    setMesVisto(new Date(base.getFullYear(), base.getMonth(), 1));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aberto]);

  // painel solto na tela (o modal não corta), embaixo do campo ou em cima se não couber
  useEffect(() => {
    if (!aberto) return;
    const ALTURA = 340;
    const medir = () => {
      const r = gatilho.current?.getBoundingClientRect();
      if (!r) return;
      const cabeEmbaixo = window.innerHeight - r.bottom >= ALTURA + 12 || r.top < ALTURA;
      // exatamente a largura e o alinhamento do campo (mínimo de 200px só em telas muito estreitas)
      const largura = Math.max(r.width, 200);
      setPosicao({
        left: Math.min(r.left, window.innerWidth - largura - 8),
        width: largura,
        ...(cabeEmbaixo ? { top: r.bottom + 6 } : { bottom: window.innerHeight - r.top + 6 }),
      });
    };
    medir();
    window.addEventListener("resize", medir);
    window.addEventListener("scroll", medir, true);
    return () => {
      window.removeEventListener("resize", medir);
      window.removeEventListener("scroll", medir, true);
    };
  }, [aberto]);

  // fecha ao clicar fora ou com Esc
  useEffect(() => {
    if (!aberto) return;
    const fora = (e) => caixa.current && !caixa.current.contains(e.target) && setAberto(false);
    const tecla = (e) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        setAberto(false);
      }
    };
    document.addEventListener("mousedown", fora);
    document.addEventListener("keydown", tecla, true);
    return () => {
      document.removeEventListener("mousedown", fora);
      document.removeEventListener("keydown", tecla, true);
    };
  }, [aberto]);

  function escolher(d) {
    aoMudar(paraTexto(d));
    setAberto(false);
  }

  // dias da grade: começa no domingo da semana do dia 1
  const primeiro = new Date(mesVisto.getFullYear(), mesVisto.getMonth(), 1);
  const inicio = new Date(primeiro);
  inicio.setDate(1 - primeiro.getDay());
  const dias = Array.from({ length: 42 }, (_, i) => {
    const d = new Date(inicio);
    d.setDate(inicio.getDate() + i);
    return d;
  });
  const mesmoDia = (a, b) => a && b && paraTexto(a) === paraTexto(b);
  const mudarMes = (n) => setMesVisto(new Date(mesVisto.getFullYear(), mesVisto.getMonth() + n, 1));

  return (
    <Caixa ref={caixa}>
      {texto && <label className="form-label">{texto}</label>}
      <button
        ref={gatilho}
        type="button"
        className={`form-select gatilho${aberto ? " aberto" : ""}`}
        style={erro ? { borderColor: "#e5534b" } : undefined}
        onClick={() => setAberto((a) => !a)}
        aria-haspopup="dialog"
        aria-expanded={aberto}
      >
        <CalendarDays size={16} className="icone" />
        {escolhida ? (
          <strong>{escolhida.toLocaleDateString("pt-BR")}</strong>
        ) : (
          <span className="placeholder-texto">{placeholder}</span>
        )}
      </button>

      {aberto && posicao && (
        <Painel style={posicao} role="dialog" aria-label="Escolher data">
          <div className="topo">
            <button type="button" onClick={() => mudarMes(-1)} aria-label="Mês anterior">
              <ChevronLeft size={16} />
            </button>
            <strong>
              {MESES[mesVisto.getMonth()]} {mesVisto.getFullYear()}
            </strong>
            <button type="button" onClick={() => mudarMes(1)} aria-label="Próximo mês">
              <ChevronRight size={16} />
            </button>
          </div>

          <div className="grade">
            {SEMANA.map((s, i) => (
              <span key={i} className="semana">
                {s}
              </span>
            ))}
            {dias.map((d) => {
              const foraDoMes = d.getMonth() !== mesVisto.getMonth();
              const classes = [
                "dia",
                foraDoMes && "fora",
                mesmoDia(d, hoje) && "hoje",
                mesmoDia(d, escolhida) && "escolhido",
              ]
                .filter(Boolean)
                .join(" ");
              return (
                <button
                  key={paraTexto(d)}
                  type="button"
                  className={classes}
                  onClick={() => escolher(d)}
                  aria-label={d.toLocaleDateString("pt-BR")}
                  aria-pressed={mesmoDia(d, escolhida)}
                >
                  {d.getDate()}
                </button>
              );
            })}
          </div>

          <div className="rodape">
            <button type="button" onClick={() => escolher(new Date())}>
              Hoje
            </button>
            {escolhida && (
              <button
                type="button"
                className="limpar"
                onClick={() => {
                  aoMudar("");
                  setAberto(false);
                }}
              >
                Limpar
              </button>
            )}
          </div>
        </Painel>
      )}
    </Caixa>
  );
}

const Caixa = styled.div`
  position: relative;

  .gatilho {
    display: flex;
    align-items: center;
    gap: 8px;
    text-align: left;
    min-height: 38px;
    cursor: pointer;

    .icone {
      flex-shrink: 0;
      color: var(--bs-secondary-color, #6c757d);
    }

    strong {
      font-weight: 600;
    }
  }

  .gatilho.aberto {
    border-color: #86b7fe;
    box-shadow: 0 0 0 0.25rem rgba(13, 110, 253, 0.25);
  }

  .placeholder-texto {
    color: var(--bs-secondary-color, #6c757d);
  }
`;

const Painel = styled.div`
  position: fixed;
  z-index: 2000; /* left, top e width vêm do campo (cálculo acima) */
  padding: 10px;
  border: 1px solid var(--bs-border-color, #dee2e6);
  border-radius: 12px;
  background: var(--bs-body-bg, #fff);
  color: var(--bs-body-color, #212529);
  box-shadow: 0 12px 32px rgba(15, 23, 42, 0.18);

  button {
    border: none;
    background: transparent;
    color: inherit;
    padding: 0;
  }

  .topo {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 8px;

    strong {
      font-size: 0.95rem;
      font-weight: 700;
    }

    button {
      width: 30px;
      height: 30px;
      border-radius: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    button:hover {
      background: var(--bs-tertiary-bg, #f1f5f9);
    }
  }

  .grade {
    display: grid;
    grid-template-columns: repeat(7, 1fr);
    gap: 2px;
  }

  .semana {
    text-align: center;
    font-size: 0.72rem;
    font-weight: 700;
    color: var(--bs-secondary-color, #6c757d);
    padding: 4px 0;
  }

  .dia {
    height: 30px;
    border-radius: 8px;
    font-size: 0.88rem;
    font-weight: 500;
  }

  .dia:hover {
    background: var(--bs-tertiary-bg, #f1f5f9);
  }

  .dia.fora {
    color: var(--bs-secondary-color, #6c757d);
    opacity: 0.5;
  }

  .dia.hoje {
    box-shadow: inset 0 0 0 1.5px var(--ps-primaria, #1d5bf0);
    font-weight: 700;
  }

  .dia.escolhido {
    background: var(--ps-preenchimento, #1d5bf0);
    color: #fff;
    font-weight: 700;
  }

  .rodape {
    display: flex;
    justify-content: space-between;
    margin-top: 8px;
    padding-top: 8px;
    border-top: 1px solid var(--bs-border-color, #dee2e6);

    button {
      font-size: 0.82rem;
      font-weight: 700;
      color: var(--ps-primaria, #1d5bf0);
      padding: 4px 8px;
      border-radius: 8px;
    }

    button:hover {
      background: var(--bs-tertiary-bg, #f1f5f9);
    }

    .limpar {
      color: var(--bs-secondary-color, #6c757d);
    }
  }
`;
