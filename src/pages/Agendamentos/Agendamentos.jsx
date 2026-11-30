import Modal from "../../components/Modal/Modal";
import ModalConfirmacao from "../../components/Modal/ModalConfirmacao";
import Input from "../../components/Input/Input.jsx";
import { useDados } from "../../context/DadosContext";
import Button from "../../components/Button/Button";
import ButtonX from "../../components/Button/ButtonX.jsx";
import Tabela from "../../components/TabelaTeste/TabelaT.jsx";
import Paginacao, { usePaginacao } from "../../components/Paginacao/Paginacao.jsx";
import SeletorPet from "../../components/SeletorPet/SeletorPet.jsx";
import SeletorBusca from "../../components/SeletorBusca/SeletorBusca.jsx";
import SeletorData from "../../components/SeletorData/SeletorData.jsx";

// horários da agenda: das 07:00 às 20:00, de 10 em 10 minutos
const HORARIOS = Array.from({ length: (20 - 7) * 6 + 1 }, (_, i) => {
  const minutos = 7 * 60 + i * 10;
  return `${String(Math.floor(minutos / 60)).padStart(2, "0")}:${String(minutos % 60).padStart(2, "0")}`;
});
const OPCOES_HORARIO = HORARIOS.map((h) => ({ valor: h, titulo: h }));
import BarraFiltro from "../../components/Filtro/BarraFiltro.jsx";
import { X } from "lucide-react";
import Form from "../../components/Forms/Forms";
import SecaoForm from "../../components/Forms/SecaoForm.jsx";
import ModalRodape from "../../components/Modal/ModalRodape.jsx";
import * as S from "./Agendamentos.Styled";
import CabecalhoPagina from "../../components/CabecalhoPagina/CabecalhoPagina.jsx";
import { useEffect, useState } from "react";
import useEnvio from "../../hooks/useEnvio";
import api from "../../service/api";
import { normalizarPet, normalizarServico, lista } from "../../utils/normalizar";
import { alerta } from "../../utils/Alertas";
import { confirmarExclusao, mensagemDaApi } from "../../components/ConfirmarExclusao/ConfirmarExclusao.jsx";

const Agendamentos = () => {
  const [openModal, setOpenModal] = useState(false);

  const [editandoId, setEditandoId] = useState(null);

  // concluir, cancelar e reabrir pedem confirmação, na mesma janela do painel do dia
  const [acaoStatus, setAcaoStatus] = useState(null); // { tipo: "concluir" | "cancelar" | "reabrir", item }
  const [salvandoStatus, setSalvandoStatus] = useState(false);
  
  const [busca, setBusca] = useState("");
  const [filtroAtivo, setFiltroAtivo] = useState("todos");
  const {
    clientes, setClientes, pets, setPets, servicos, setServicos, agendamentos, setAgendamentos,
  } = useDados();

  // A tela precisa de clientes, pets e serviços para o formulário. Se ainda não foram
  // carregados por outra tela (por exemplo, ao abrir Agendamentos direto ou dar F5), busca aqui.
  useEffect(() => {
    async function carregarApoio() {
      const [rServ, rTut, rPets] = await Promise.allSettled([
        servicos.length ? null : api.get("/api/servicos?size=200"),
        clientes.length ? null : api.get("/api/tutores?size=200"),
        pets.length ? null : api.get("/api/pets?size=200"),
      ]);
      if (rServ.value) setServicos(lista(rServ.value.data).map(normalizarServico));
      if (rTut.value) setClientes(lista(rTut.value.data));
      if (rPets.value) setPets(lista(rPets.value.data).map(normalizarPet));
    }
    carregarApoio();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [petId, setPetId] = useState("");
  const [servicosIds, setServicosIds] = useState([]);
  const [data, setData] = useState("");
  const [horario, setHorario] = useState("");

  // Converte a resposta do Java para o formato usado na tela.
  // O back devolve "servicos" (lista com id, nome e preço de cada serviço) e "total" (soma).
  function formatarAgendamento(a) {
    const itens = Array.isArray(a.servicos) ? a.servicos : [];
    return {
      id: a.id,
      pet: a.pet,
      servico: itens.length ? itens.map((s) => s.nome).join(", ") : a.servico,
      servicosIds: itens.map((s) => s.id),
      valor:
        a.total ??
        (itens.length ? itens.reduce((soma, s) => soma + Number(s.preco ?? 0), 0) : null),
      observacao: a.observacao ?? "",
      data: a.dataHora?.slice(0, 10),
      horario: a.dataHora?.slice(11, 16),
      status: String(a.status ?? "AGENDADO").toUpperCase(),
    };
  }

  // Busca os agendamentos no backend
  useEffect(() => {
    async function carregarAgendamentos() {
      try {
        const resposta = await api.get("/api/agendamentos?size=200");

        console.log("Resposta dos agendamentos:", resposta.data);

        const lista = resposta.data.content ?? resposta.data;

        setAgendamentos(lista.map(formatarAgendamento));
      } catch (erro) {
        console.error("Status HTTP:", erro.response?.status);
        console.error("Resposta do backend:", erro.response?.data);
        console.error("URL requisitada:", erro.config?.url);
      }
    }

    carregarAgendamentos();
  }, [setAgendamentos]);

  const contar = (status) =>
    agendamentos.filter((a) => a.status === status).length;

  const filtros = [
    { chave: "todos", rotulo: "Todos", quantidade: agendamentos.length },
    { chave: "AGENDADO", rotulo: "Agendado", quantidade: contar("AGENDADO") },
    { chave: "CONFIRMADO", rotulo: "Confirmado", quantidade: contar("CONFIRMADO") },
    { chave: "EM_ANDAMENTO", rotulo: "Em andamento", quantidade: contar("EM_ANDAMENTO") },
    {
      chave: "CONCLUIDO",
      rotulo: "Concluído",
      quantidade: contar("CONCLUIDO"),
    },
    {
      chave: "CANCELADO",
      rotulo: "Cancelado",
      quantidade: contar("CANCELADO"),
    },
  ];

  function iniciarEdicao(a) {
    const petEncontrado = pets.find(
      (p) => p.nome === a.pet || p.id === a.petId,
    );

    // serviços do agendamento: pelos ids que o back devolve; para registros antigos, pelos nomes
    let idsServicos = (a.servicosIds ?? []).filter((id) => servicos.some((s) => s.id === id));
    if (!idsServicos.length && a.servico) {
      const nomes = a.servico.split(",").map((n) => n.trim());
      idsServicos = servicos.filter((s) => nomes.includes(s.nome)).map((s) => s.id);
    }

    if (!petEncontrado || !idsServicos.length) {
      alerta.erro("Não foi possível localizar o pet ou os serviços deste agendamento.");
      return;
    }

    let dataFormatada = a.data ?? "";
    let horarioFormatado = a.horario ?? "";

    if (Array.isArray(a.dataHora)) {
      const [ano, mes, dia, hora = 0, minuto = 0] = a.dataHora;

      dataFormatada = `${ano}-${String(mes).padStart(2, "0")}-${String(dia).padStart(2, "0")}`;
      horarioFormatado = `${String(hora).padStart(2, "0")}:${String(minuto).padStart(2, "0")}`;
    } else if (a.dataHora) {
      const valor = a.dataHora;

      const partes = valor.match(/^(\d{2})-(\d{2})-(\d{4}) (\d{2}):(\d{2})/);

      if (partes) {
        dataFormatada = `${partes[3]}-${partes[2]}-${partes[1]}`;
        horarioFormatado = `${partes[4]}:${partes[5]}`;
      } else {
        const dataHoraISO = valor.match(
          /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})/,
        );

        if (dataHoraISO) {
          dataFormatada = `${dataHoraISO[1]}-${dataHoraISO[2]}-${dataHoraISO[3]}`;
          horarioFormatado = `${dataHoraISO[4]}:${dataHoraISO[5]}`;
        }
      }
    }

    setEditandoId(a.id);
    setPetId(String(petEncontrado.id));
    setServicosIds(idsServicos);
    setData(dataFormatada);
    setHorario(horarioFormatado);
    
    setOpenModal(true);
  }

  const [enviando, enviar] = useEnvio(); // trava o clique duplo

  async function addAgendamento() {
    if (!petId || servicosIds.length === 0 || !data || !horario) {
      alerta.aviso("Preencha todos os campos obrigatórios.");
      return;
    }

    const [ano, mes, dia] = data.split("-");

    const dados = {
      dataHora: `${dia}-${mes}-${ano} ${horario}:00`,
      petID: Number(petId),
      servicoIDs: servicosIds.map(Number),
    };

    try {
      const resposta = await api.post("/api/agendamentos", dados);

      setAgendamentos((atuais) => [
        ...atuais,
        formatarAgendamento(resposta.data),
      ]);

      setPetId("");
      setServicosIds([]);
      setData("");
      setHorario("");
      setOpenModal(false);
      alerta.sucesso("Agendamento cadastrado.");
    } catch (erro) {
      console.error("Erro ao cadastrar agendamento:", erro);

      alerta.erro(mensagemDaApi(erro, "Não foi possível cadastrar o agendamento."));
    }
  }

  async function excluirAgendamento(id) {
    const ag = agendamentos.find((a) => a.id === id);
    const confirmar = await confirmarExclusao({
      titulo: "Excluir agendamento?",
      mensagem: ag?.pet
        ? `O agendamento de ${ag.pet} será removido e não poderá ser recuperado.`
        : "Este agendamento será removido e não poderá ser recuperado.",
    });

    if (!confirmar) return;

    try {
      await api.delete(`/api/agendamentos/${id}`);

      setAgendamentos((atuais) => atuais.filter((a) => a.id !== id));

      alerta.sucesso("Agendamento excluído.");
    } catch (erro) {
      console.error(
        "Erro ao excluir agendamento:",
        erro.response?.data ?? erro,
      );

      alerta.erro(mensagemDaApi(erro, "Não foi possível excluir o agendamento."));
    }
  }

  async function editarAgendamento() {
    if (!editandoId || !petId || !servicosIds.length || !data || !horario) {
      alerta.aviso("Preencha todos os campos obrigatórios.");
      return;
    }

    const [ano, mes, dia] = data.split("-");

    const atual = agendamentos.find((a) => a.id === editandoId);
    const dados = {
      dataHora: `${dia}-${mes}-${ano} ${horario}:00`,
      observacao: atual?.observacao || undefined,
      petID: Number(petId),
      servicoIDs: servicosIds.map(Number),
    };

    try {
      const resposta = await api.put(`/api/agendamentos/${editandoId}`, dados);

      setAgendamentos((atuais) =>
        atuais.map((a) =>
          a.id === editandoId ? formatarAgendamento(resposta.data) : a,
        ),
      );

      setEditandoId(null);
      setPetId("");
      setServicosIds([]);
      setData("");
      setHorario("");
      
      setOpenModal(false);

      alerta.sucesso("Agendamento alterado.");
    } catch (erro) {
      console.error(
        "Erro ao alterar agendamento:",
        erro.response?.data ?? erro,
      );

      alerta.erro(mensagemDaApi(erro, "Não foi possível alterar o agendamento."));
    }
  }
  // marcar ou desmarcar um serviço
  function alternarServico(id) {
    setServicosIds((atual) =>
      atual.includes(id) ? atual.filter((s) => s !== id) : [...atual, id],
    );
  }

  const buscarPet = (a) =>
    a.pet
      ? (pets.find((p) => p.nome === a.pet) ?? { nome: a.pet })
      : pets.find((p) => p.id === a.petId);

  const nomeDono = (a) => {
    const pet = buscarPet(a);

    return clientes.find((c) => c.id === pet?.donoId)?.nome ?? "";
  };

  const nomesServicos = (a) =>
    a.servico ??
    a.servicosIds
      ?.map((id) => servicos.find((s) => s.id === id)?.nome)
      .filter(Boolean)
      .join(", ") ??
    "";

  // soma dos serviços marcados
  const valorTotal = servicos
    .filter((s) => servicosIds.includes(s.id))
    .reduce((soma, s) => soma + Number(s.valor), 0);

  // rota do back para cada status e para quais status cada um pode ir
  const ROTA_STATUS = {
    AGENDADO: "reabrir", // só a partir de Concluído (o back recusa nos outros casos)
    CONFIRMADO: "confirmar",
    EM_ANDAMENTO: "iniciar",
    CONCLUIDO: "concluido",
    CANCELADO: "cancelar",
  };
  const PROXIMOS = {
    AGENDADO: ["CONFIRMADO", "EM_ANDAMENTO", "CONCLUIDO", "CANCELADO"],
    CONFIRMADO: ["EM_ANDAMENTO", "CONCLUIDO", "CANCELADO"],
    EM_ANDAMENTO: ["CONCLUIDO", "CANCELADO"],
    CONCLUIDO: ["AGENDADO"], // reabrir, caso tenha sido concluído por engano
    CANCELADO: [],
  };
  const ROTULO_STATUS = {
    AGENDADO: "Agendado",
    CONFIRMADO: "Confirmado",
    EM_ANDAMENTO: "Em andamento",
    CONCLUIDO: "Concluído",
    CANCELADO: "Cancelado",
  };

  // tipo de ação de cada status que precisa de confirmação
  const ACAO_COM_CONFIRMACAO = { CONCLUIDO: "concluir", CANCELADO: "cancelar", AGENDADO: "reabrir" };

  function mudarStatus(id, status) {
    if (!ROTA_STATUS[status]) {
      alerta.aviso("Não é possível voltar o agendamento para esse status.");
      return;
    }
    const tipo = ACAO_COM_CONFIRMACAO[status];
    if (tipo) {
      const item = agendamentos.find((a) => a.id === id);
      setAcaoStatus({ tipo, item, status });
      return;
    }
    enviarStatus(id, status); // confirmar e iniciar não pedem confirmação
  }

  async function enviarStatus(id, status) {
    try {
      const resposta = await api.put(`/api/agendamentos/${id}/${ROTA_STATUS[status]}`);
      const atualizado = formatarAgendamento(resposta.data);
      setAgendamentos((atuais) =>
        atuais.map((a) => (a.id === id ? atualizado : a)),
      );
      return true;
    } catch (erro) {
      console.error("Erro ao mudar status:", erro.response?.data ?? erro);
      alerta.erro(mensagemDaApi(erro, "Não foi possível alterar o status no servidor."));
      return false;
    }
  }

  async function confirmarAcaoStatus() {
    setSalvandoStatus(true);
    const ok = await enviarStatus(acaoStatus.item.id, acaoStatus.status);
    setSalvandoStatus(false);
    if (ok) {
      alerta.sucesso(
        {
          concluir: "Atendimento concluído!",
          cancelar: "Agendamento cancelado.",
          reabrir: "Atendimento reaberto.",
        }[acaoStatus.tipo],
      );
      setAcaoStatus(null);
    }
  }

  function fecharModalAgendamento() {
    setOpenModal(false);
    setEditandoId(null);
    setPetId("");
    setServicosIds([]);
    setData("");
    setHorario("");
  }

  const visiveis = agendamentos.filter((a) => {
    const passaFiltro = filtroAtivo === "todos" || a.status === filtroAtivo;
    const texto = busca.toLowerCase();
    const passaBusca = [
      buscarPet(a)?.nome ?? "",
      nomeDono(a),
      nomesServicos(a),
    ].some((campo) => campo.toLowerCase().includes(texto));
    return passaFiltro && passaBusca;
  });

  // 8 agendamentos por página; trocar a busca ou a aba volta para a primeira
  const paginacao = usePaginacao(visiveis, 8);
  const { setPagina } = paginacao;
  useEffect(() => {
    setPagina(0);
  }, [busca, filtroAtivo, setPagina]);

  const corStatus = {
    pendente: "bg-warning-subtle text-warning-emphasis",
    confirmado: "bg-success-subtle text-success-emphasis",
    concluido: "bg-primary-subtle text-primary-emphasis",
    cancelado: "bg-danger-subtle text-danger-emphasis",
  };

  // cor do status: agendado = amarelo, confirmado = azul, em andamento = roxo,
  // concluído = verde, cancelado = vermelho
  const estiloStatus = (status) => {
    const cores = {
      CONFIRMADO: { fundo: "var(--st-confirmado-fundo)", texto: "var(--st-confirmado-texto)", borda: "var(--st-confirmado-borda)" },
      EM_ANDAMENTO: { fundo: "var(--st-andamento-fundo)", texto: "var(--st-andamento-texto)", borda: "var(--st-andamento-borda)" },
      CONCLUIDO: { fundo: "var(--st-concluido-fundo)", texto: "var(--st-concluido-texto)", borda: "var(--st-concluido-borda)" },
      CANCELADO: { fundo: "var(--st-cancelado-fundo)", texto: "var(--st-cancelado-texto)", borda: "var(--st-cancelado-borda)" },
    };
    const c = cores[status] ?? { fundo: "var(--st-agendado-fundo)", texto: "var(--st-agendado-texto)", borda: "var(--st-agendado-borda)" };
    return {
      backgroundColor: c.fundo,
      color: c.texto,
      borderColor: c.borda,
      opacity: 1, // o select travado (concluído/cancelado) não fica apagado
      borderRadius: 999, // redondo, igual aos status do Dashboard
    };
  };

  const camposAgenda = [
    {
      chave: "pet",
      rotulo: "Pet / Dono",
      render: (a) => (
        <div>
          <div className="fw-semibold">{buscarPet(a)?.nome}</div>
          <div className="text-secondary" style={{ fontSize: "0.75rem" }}>
            {nomeDono(a)}
          </div>
        </div>
      ),
    },
    { chave: "servicos", rotulo: "Serviços", render: (a) => nomesServicos(a) },
    {
      chave: "data",
      rotulo: "Data & Hora",
      render: (a) => (
        <div>
          <div className="fw-semibold">
            {new Date(a.data + "T00:00:00").toLocaleDateString("pt-BR", {
              day: "numeric",
              month: "short",
            })}
          </div>
          <div className="text-secondary" style={{ fontSize: "0.75rem" }}>
            {a.horario}
          </div>
        </div>
      ),
    },
    {
      chave: "valor",
      rotulo: "Valor",
      render: (a) =>
        a.valor == null
          ? "—"
          : Number(a.valor).toLocaleString("pt-BR", {
              style: "currency",
              currency: "BRL",
            }),
    },
    {
      chave: "status",
      rotulo: "Status",
      render: (a) => (
        <select
          className="form-select form-select-sm mx-auto fw-semibold"
          style={{ width: 160, ...estiloStatus(a.status) }} // mesma largura para todos os status
          value={a.status}
          onChange={(e) => mudarStatus(a.id, e.target.value)}
          disabled={!(PROXIMOS[a.status] ?? []).length}
        >
          {[a.status, ...(PROXIMOS[a.status] ?? [])].map((st) => (
            <option key={st} value={st}>
              {a.status === "CONCLUIDO" && st === "AGENDADO"
                ? "Reabrir"
                : ROTULO_STATUS[st] ?? st}
            </option>
          ))}
        </select>
      ),
    },
  ];

  return (
    <div>
      <CabecalhoPagina
        sobre="Agenda do petshop"
        icone="calendar3"
        titulo="Agendamentos"
        subtitulo="Cada pet com os seus serviços e o seu horário."
        acao={
          <Button
            className="btn-primary"
            texto={<><i className="bi bi-plus-lg me-1"></i> Novo Agendamento</>}
            onClick={() => setOpenModal(true)}
          />
        }
      />
      <S.FiltroT>
        <BarraFiltro
          busca={busca}
          aoBuscar={setBusca}
          placeholder="Buscar por pet, dono ou serviço..."
          filtros={filtros}
          filtroAtivo={filtroAtivo}
          aoMudarFiltro={setFiltroAtivo}
        />
        <Tabela
          aoExcluir={excluirAgendamento}
          aoEditar={iniciarEdicao}
          campos={camposAgenda}
          dados={paginacao.itens}
        />
        <Paginacao {...paginacao} rotulo={visiveis.length === 1 ? "agendamento" : "agendamentos"} solta />
      </S.FiltroT>
      <ModalConfirmacao
        aberto={!!acaoStatus}
        perigo={acaoStatus?.tipo === "cancelar"}
        titulo={
          {
            concluir: "Concluir atendimento",
            cancelar: "Cancelar agendamento",
            reabrir: "Reabrir atendimento",
          }[acaoStatus?.tipo] ?? ""
        }
        texto={
          acaoStatus &&
          {
            concluir: `Confirmar que o atendimento de ${acaoStatus.item?.pet} (${acaoStatus.item?.servico}) foi concluído? O valor entra na receita diária.`,
            cancelar: `Tem certeza que deseja cancelar o agendamento de ${acaoStatus.item?.pet} (${acaoStatus.item?.servico})?`,
            reabrir: `O atendimento de ${acaoStatus.item?.pet} (${acaoStatus.item?.servico}) volta para Agendado e o valor deixa de contar na receita do dia. Use quando ele foi concluído por engano.`,
          }[acaoStatus.tipo]
        }
        textoConfirmar={
          { concluir: "Sim, concluir", cancelar: "Sim, cancelar", reabrir: "Sim, reabrir" }[acaoStatus?.tipo] ?? "Confirmar"
        }
        carregando={salvandoStatus}
        aoConfirmar={confirmarAcaoStatus}
        aoFechar={() => !salvandoStatus && setAcaoStatus(null)}
      />
      <div>
        <Modal tema largura={980} isOpen={openModal} aoFechar={fecharModalAgendamento}>
          <Form
            tema
            hForm={<ButtonX tema texto={<X size={16} />} onClick={fecharModalAgendamento} />}
            tForm={editandoId ? "Alterar agendamento" : "Novo agendamento"}
          >
            <SecaoForm numero={1} titulo="Pet e horário" descricao="Quem vai ser atendido e quando.">
              <div className="row g-3">
                <div className="col-md-6">
                  {/* lista com busca: não vira uma lista enorme quando há muitos pets */}
                  <SeletorPet
                    texto="Pet *"
                    valor={petId}
                    aoMudar={setPetId}
                    placeholder="Escolha o pet"
                    opcoes={pets.map((p) => ({
                      valor: p.id,
                      pet: p.nome,
                      tutor: clientes.find((c) => String(c.id) === String(p.donoId))?.nome ?? "Sem tutor",
                      detalhe: [p.especie, p.raca].filter(Boolean).join(" · "),
                    }))}
                  />
                </div>
                <div className="col-6 col-md-3">
                  <SeletorData texto="Data *" valor={data} aoMudar={setData} />
                </div>
                <div className="col-6 col-md-3">
                  <SeletorBusca
                    texto="Horário *"
                    valor={horario}
                    aoMudar={setHorario}
                    opcoes={HORARIOS.includes(horario) || !horario ? OPCOES_HORARIO : [{ valor: horario, titulo: horario }, ...OPCOES_HORARIO]}
                    placeholder="--:--"
                    textoBusca="Ex.: 14"
                    nomeItens={["horário", "horários"]}
                    vazio="Nenhum horário."
                  />
                </div>
              </div>
            </SecaoForm>

            <SecaoForm numero={2} titulo="Serviços" descricao="Marque um ou mais serviços. O total é somado automaticamente.">
              <S.GradeServicos>
                {servicos.map((s) => {
                  const marcado = servicosIds.includes(s.id);
                  return (
                    <S.CartaoServico key={s.id} htmlFor={`serv-${s.id}`} $marcado={marcado}>
                      <input
                        id={`serv-${s.id}`}
                        className="form-check-input mt-1 flex-shrink-0"
                        type="checkbox"
                        checked={marcado}
                        onChange={() => alternarServico(s.id)}
                      />
                      <span className="nome">
                        <strong>{s.nome}</strong>
                        {s.duracao != null && <small>{s.duracao} min</small>}
                      </span>
                      <span className="preco">
                        {Number(s.valor).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
                      </span>
                    </S.CartaoServico>
                  );
                })}
              </S.GradeServicos>
            </SecaoForm>

            <ModalRodape
              aoCancelar={fecharModalAgendamento}
              aoConfirmar={() => enviar(editandoId ? editarAgendamento : addAgendamento)}
              carregando={enviando}
              textoConfirmar={enviando ? "Salvando..." : editandoId ? "Salvar alterações" : "Cadastrar agendamento"}
              extra={
                <span className="d-flex align-items-baseline gap-2">
                  <span className="text-secondary fw-semibold">Total</span>
                  <span className="fw-bold fs-4">
                    {valorTotal.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
                  </span>
                </span>
              }
            />
          </Form>
        </Modal>
      </div>
    </div>
  );
};

export default Agendamentos;
