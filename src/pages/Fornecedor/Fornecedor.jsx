import { useEffect, useState } from "react";
import useEnvio from "../../hooks/useEnvio";
import { useDados } from "../../context/DadosContext";
import { categoriasProduto } from "../../utils/opcoes";
import api from "../../service/api";
import { alerta } from "../../utils/Alertas";
import { confirmarExclusao, mensagemDaApi } from "../../components/ConfirmarExclusao/ConfirmarExclusao.jsx";
import Modal from "../../components/Modal/Modal";
import ButtonX from "../../components/Button/ButtonX.jsx";
import { X } from "lucide-react";
import Input from "../../components/Input/Input";
import SeletorBusca from "../../components/SeletorBusca/SeletorBusca.jsx";
import {
  mascaraCnpj,
  mascaraTelefone,
  telefoneCompleto,
  AVISO_TELEFONE,
  TAMANHO_CNPJ,
  TAMANHO_TELEFONE,
} from "../../utils/mascaras.js";
import Button from "../../components/Button/Button";
import Form from "../../components/Forms/Forms";
import SecaoForm from "../../components/Forms/SecaoForm.jsx";
import ModalRodape from "../../components/Modal/ModalRodape.jsx";
import Tabela from "../../components/TabelaTeste/TabelaT";
import Paginacao, { usePaginacao } from "../../components/Paginacao/Paginacao.jsx";
import CardResumo from "../../components/Cards/CardResumo";
import BarraFiltro from "../../components/Filtro/BarraFiltro";
import * as S from "./Fornecedor.Styled";
import CabecalhoPagina from "../../components/CabecalhoPagina/CabecalhoPagina.jsx";
import CampoEndereco, {
  enderecoVazio,
  lerEndereco,
  montarEndereco,
} from "../../components/CampoEndereco/CampoEndereco.jsx";

// 14 números -> 00.000.000/0000-00
const formatarCnpj = (c) =>
  String(c ?? "").replace(
    /^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/,
    "$1.$2.$3/$4-$5",
  );

// por enquanto a categoria usa a lista do produto (só na tela)
const rotuloCategoria = (valor) =>
  categoriasProduto.find((c) => c.valor === valor)?.rotulo ?? valor;

// o "contato" da tela é o nomeFantasia do back
// status: o back grava "ATIVO" / "INATIVO"; a tela mostra "Ativo" / "Inativo"
const statusDaTela = (s) => (s === "INATIVO" ? "Inativo" : "Ativo");
const statusDoBack = (s) => (s === "Inativo" ? "INATIVO" : "ATIVO");
const doBack = (f) => ({
  ...f,
  nomeContato: f.nomeFantasia,
  ...(f.status ? { status: statusDaTela(f.status) } : {}),
});

const Fornecedor = () => {
  const { fornecedores, setFornecedores, produtos } = useDados();

  const [openModal, setOpenModal] = useState(false);
  const [fornecedorEditando, setFornecedorEditando] = useState(null);
  const [razaoSocial, setRazaoSocial] = useState("");
  const [cnpj, setCnpj] = useState("");
  const [categoria, setCategoria] = useState("");
  const [nomeContato, setNomeContato] = useState("");
  const [endereco, setEndereco] = useState(enderecoVazio);
  const [telefone, setTelefone] = useState("");
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState("Ativo");
  const [busca, setBusca] = useState("");
  const [filtroAtivo, setFiltroAtivo] = useState("Todos");

  // carrega os fornecedores do back ao abrir a página
  useEffect(() => {
    async function carregarFornecedores() {
      try {
        const resposta = await api.get("/api/fornecedores?size=200");
        const lista = resposta.data.content ?? resposta.data;

        // status vem do banco; se o back ainda não tiver o campo, fica "Ativo"
        setFornecedores((atuais) =>
          lista.map((f) => {
            const local = atuais.find((x) => String(x.id) === String(f.id));
            return {
              status: local?.status ?? "Ativo",
              ...doBack(f),
              categoria: f.categoria ?? local?.categoria,
            };
          }),
        );
      } catch (erro) {
        console.error("Erro ao carregar fornecedores:", erro);
      }
    }
    carregarFornecedores();
  }, []);

  // ---------- modal ----------
  function limparCampos() {
    setRazaoSocial("");
    setCnpj("");
    setCategoria("");
    setNomeContato("");
    setTelefone("");
    setEmail("");
    setEndereco(enderecoVazio);
    setStatus("Ativo");
  }

  function abrirNovo() {
    limparCampos();
    setFornecedorEditando(null);
    setOpenModal(true);
  }

  function abrirEditar(f) {
    setRazaoSocial(f.razaoSocial ?? "");
    setCnpj(mascaraCnpj(f.cnpj ?? ""));
    setCategoria(f.categoria ?? "");
    setNomeContato(f.nomeContato ?? "");
    setTelefone(mascaraTelefone(f.telefone ?? ""));
    setEmail(f.email ?? "");
    setEndereco(lerEndereco(f.endereco));
    setStatus(f.status ?? "Ativo");
    setFornecedorEditando(f);
    setOpenModal(true);
  }

  function fecharModal() {
    limparCampos();
    setFornecedorEditando(null);
    setOpenModal(false);
  }

  // ---------- salvar e excluir ----------
  const [enviando, enviar] = useEnvio(); // trava o clique duplo

  async function salvarFornecedor() {
    const cnpjLimpo = cnpj.replace(/\D/g, "");

    if (!razaoSocial || !categoria) return;
    if (cnpjLimpo.length !== 14) {
      alerta.aviso("O CNPJ deve ter 14 números.");
      return;
    }
    // telefone é opcional, mas se for preenchido precisa estar completo
    if (telefone && !telefoneCompleto(telefone)) {
      alerta.aviso(AVISO_TELEFONE);
      return;
    }

    const dadosBack = {
      razaoSocial,
      cnpj: cnpjLimpo,
      nomeFantasia: nomeContato || null,
      categoria, 
      telefone: telefone || null,
      email: email || null,
      cep: endereco.cep.replace(/\D/g, "") || null,
      endereco: montarEndereco(endereco) || null,
      status: statusDoBack(status), // gravado no banco
    };

    // se o back ainda não devolver o status, a tela usa o que foi escolhido
    const soFront = { categoria, status, endereco: dadosBack.endereco };

    try {
      let resposta;
      if (fornecedorEditando) {
        resposta = await api.put(
          `/api/fornecedores/${fornecedorEditando.id}`,
          dadosBack,
        );
        setFornecedores(
          fornecedores.map((f) =>
            f.id === fornecedorEditando.id
              ? { ...f, ...soFront, ...doBack(resposta.data) }
              : f,
          ),
        );
      } else {
        resposta = await api.post("/api/fornecedores", dadosBack);
        setFornecedores([
          ...fornecedores,
          { ...soFront, ...doBack(resposta.data) },
        ]);
      }

      // avisa como o fornecedor ficou salvo (vale o que o back devolveu)
      const ficouInativo = (resposta.data?.status ?? statusDoBack(status)) === "INATIVO";
      const acao = fornecedorEditando ? "salvo" : "cadastrado";
      if (ficouInativo) {
        alerta.aviso(`Fornecedor ${acao} como inativo.`);
      } else {
        alerta.sucesso(`Fornecedor ${acao} como ativo!`);
      }
      fecharModal();
    } catch (erro) {
      console.error("Erro ao salvar fornecedor:", erro.response?.data ?? erro);
      alerta.erro(mensagemDaApi(erro, "Não foi possível salvar o fornecedor."));
    }
  }

  async function deletarFornecedor(id) {
    if (produtos.some((p) => String(p.fornecedorId) === String(id))) {
      alerta.aviso(
        "Este fornecedor tem produtos no estoque. Exclua ou troque o fornecedor deles primeiro.",
      );
      return;
    }
    const fornecedor = fornecedores.find((f) => f.id === id);
    const confirmar = await confirmarExclusao({
      titulo: "Excluir fornecedor?",
      mensagem: fornecedor
        ? `"${fornecedor.nomeContato || fornecedor.razaoSocial}" será removido e não poderá ser recuperado.`
        : "Este fornecedor será removido e não poderá ser recuperado.",
    });
    if (!confirmar) return;
    try {
      await api.delete(`/api/fornecedores/${id}`);
      setFornecedores((atuais) => atuais.filter((f) => f.id !== id));
      alerta.sucesso("Fornecedor excluído.");
    } catch (erro) {
      console.log(erro.response?.data);
      alerta.erro(
        mensagemDaApi(erro, "Não foi possível excluir o fornecedor. Verifique se ele tem produtos cadastrados."),
      );
    }
  }

  // ---------- filtros ----------
  const contar = (s) => fornecedores.filter((f) => f.status === s).length;

  const filtros = [
    { chave: "Todos", rotulo: "Todos", quantidade: fornecedores.length },
    { chave: "Ativo", rotulo: "Ativos", quantidade: contar("Ativo") },
    { chave: "Inativo", rotulo: "Inativos", quantidade: contar("Inativo") },
  ];

  const visiveis = fornecedores.filter((f) => {
    const passaFiltro = filtroAtivo === "Todos" || f.status === filtroAtivo;
    const texto = busca.toLowerCase();
    const passaBusca = [
      f.razaoSocial,
      f.nomeContato,
      f.endereco, // dá para buscar por rua, bairro, cidade ou CEP
      rotuloCategoria(f.categoria),
    ].some((campo) => (campo ?? "").toLowerCase().includes(texto));
    return passaFiltro && passaBusca;
  });

  // 5 fornecedores por página; trocar a busca ou a aba volta para a primeira
  const paginacao = usePaginacao(visiveis, 5);
  const { setPagina } = paginacao;
  useEffect(() => {
    setPagina(0);
  }, [busca, filtroAtivo, setPagina]);

  // ---------- colunas ----------
  const camposFornecedores = [
    {
      chave: "razaoSocial",
      rotulo: "Fornecedor",
      render: (f) => (
        <div>
          <div className="fw-semibold">{f.razaoSocial}</div>
          <div className="text-secondary" style={{ fontSize: "0.75rem" }}>
            {f.email}
          </div>
        </div>
      ),
    },
    {
      chave: "categoria",
      rotulo: "Categoria",
      render: (f) =>
        f.categoria && (
          <span className="badge bg-primary-subtle text-primary">
            {rotuloCategoria(f.categoria)}
          </span>
        ),
    },
    {
      chave: "contato",
      rotulo: "Contato",
      render: (f) => (
        <div>
          <div>{f.nomeContato}</div>
          <div className="text-secondary" style={{ fontSize: "0.75rem" }}>
            {f.telefone}
          </div>
        </div>
      ),
    },
    {
      chave: "endereco",
      rotulo: "Endereço",
      // mesmo padrão do card de tutor em Clientes & Pets: ícone de local + texto
      render: (f) =>
        f.endereco ? (
          <span
            className="d-inline-block text-center text-secondary"
            style={{ fontSize: "0.8rem", maxWidth: 260, whiteSpace: "normal" }}
          >
            <i className="bi bi-geo-alt text-primary me-1" aria-hidden="true"></i>
            {/* hífen que não quebra: o CEP fica inteiro na mesma linha */}
            {f.endereco.replace(/(\d{5})-(\d{3})/, "$1\u2011$2")}
          </span>
        ) : (
          <span className="text-secondary">—</span>
        ),
    },
    { chave: "cnpj", rotulo: "CNPJ", render: (f) => formatarCnpj(f.cnpj) },
    {
      chave: "status",
      rotulo: "Status",
      render: (f) => (
        <span className="d-inline-flex align-items-center gap-2">
          <span
            className="rounded-circle d-inline-block"
            style={{
              width: 8,
              height: 8,
              backgroundColor: f.status === "Ativo" ? "#16a34a" : "#9ca3af",
            }}
          />
          {f.status}
        </span>
      ),
    },
  ];

  return (
    <div>
      <CabecalhoPagina
        sobre="Parceiros"
        icone="truck"
        titulo="Fornecedores"
        subtitulo={`${fornecedores.length} ${fornecedores.length === 1 ? "fornecedor cadastrado" : "fornecedores cadastrados"}`}
        acao={
          <Button
            className="btn-primary"
            texto={<><i className="bi bi-plus-lg me-1"></i> Novo Fornecedor</>}
            onClick={abrirNovo}
          />
        }
      />

      <div className="row g-3 mb-3">
        <div className="col-md-4">
          <CardResumo
            titulo="Total"
            valor={fornecedores.length}
            icone="building"
            corIcone="#2563eb"
            fundoIcone="#e0edff"
          />
        </div>
        <div className="col-md-4">
          <CardResumo
            titulo="Ativos"
            valor={contar("Ativo")}
            icone="building"
            corIcone="#16a34a"
            fundoIcone="#dcfce7"
          />
        </div>
        <div className="col-md-4">
          <CardResumo
            titulo="Inativos"
            valor={contar("Inativo")}
            icone="building"
            corIcone="#6b7280"
            fundoIcone="#f1f1f1"
          />
        </div>
      </div>

      <BarraFiltro
        busca={busca}
        aoBuscar={setBusca}
        placeholder="Buscar fornecedor, contato, categoria ou endereço..."
        filtros={filtros}
        filtroAtivo={filtroAtivo}
        aoMudarFiltro={setFiltroAtivo}
      />

      <Tabela
        campos={camposFornecedores}
        dados={paginacao.itens}
        aoEditar={abrirEditar}
        aoExcluir={deletarFornecedor}
      />
      <Paginacao {...paginacao} rotulo={visiveis.length === 1 ? "fornecedor" : "fornecedores"} solta />

      <Modal tema largura={960} isOpen={openModal} aoFechar={fecharModal}>
        <Form
          tema
          hForm={<ButtonX tema texto={<X size={16} />} onClick={fecharModal} />}
          tForm={fornecedorEditando ? "Editar fornecedor" : "Novo fornecedor"}
        >
          <SecaoForm numero={1} titulo="Dados do fornecedor" descricao="Empresa que fornece os produtos do estoque.">
            <div className="row g-3">
              <div className="col-md-8">
                <Input
                  tema
                  onChange={(e) => setRazaoSocial(e.target.value)}
                  valor={razaoSocial}
                  texto="Razão Social / Nome"
                  placeholder="Ex.: PetHigiene Distribuidora"
                  autoFocus
                />
              </div>
              <div className="col-md-4">
                <Input
                  tema
                  onChange={(e) => setCnpj(mascaraCnpj(e.target.value))}
                  valor={cnpj}
                  texto="CNPJ"
                  placeholder="00.000.000/0000-00"
                  inputMode="numeric"
                  maxLength={TAMANHO_CNPJ}
                />
              </div>
              <div className="col-md-6">
                <SeletorBusca
                  texto="Categoria"
                  valor={categoria}
                  aoMudar={setCategoria}
                  opcoes={categoriasProduto.map((c) => ({ valor: c.valor, titulo: c.rotulo }))}
                  placeholder="Escolha a categoria"
                  comBusca={false}
                  nomeItens={["categoria", "categorias"]}
                />
              </div>
              <div className="col-md-6">
                <label className="form-label">Status</label>
                <div className="d-flex gap-4 align-items-center" style={{ height: 44 }}>
                  {["Ativo", "Inativo"].map((opcao) => (
                    <div className="form-check mb-0" key={opcao}>
                      <input
                        className="form-check-input"
                        type="radio"
                        name="status"
                        id={`status-${opcao}`}
                        value={opcao}
                        checked={status === opcao}
                        onChange={(e) => setStatus(e.target.value)}
                      />
                      <label className="form-check-label" htmlFor={`status-${opcao}`}>
                        {opcao}
                      </label>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </SecaoForm>

          <SecaoForm numero={2} titulo="Contato" descricao="Com quem o pet shop fala para fazer os pedidos.">
            <div className="row g-3">
              <div className="col-md-4">
                <Input
                  tema
                  onChange={(e) => setNomeContato(e.target.value)}
                  valor={nomeContato}
                  texto="Nome do contato"
                  placeholder="Ex.: Carlos"
                />
              </div>
              <div className="col-md-4">
                <Input
                  tema
                  onChange={(e) => setTelefone(mascaraTelefone(e.target.value))}
                  valor={telefone}
                  texto="Telefone"
                  type="tel"
                  placeholder="(00) 00000-0000"
                  maxLength={TAMANHO_TELEFONE}
                />
              </div>
              <div className="col-md-4">
                <Input
                  tema
                  onChange={(e) => setEmail(e.target.value)}
                  valor={email}
                  texto="E-mail"
                  type="email"
                  placeholder="exemplo@email.com"
                />
              </div>
            </div>
          </SecaoForm>

          <SecaoForm numero={3} titulo="Endereço" descricao="Digite o CEP: rua, bairro, cidade e UF são preenchidos sozinhos.">
            <CampoEndereco tema valor={endereco} onChange={setEndereco} />
          </SecaoForm>

          <ModalRodape
            aoCancelar={fecharModal}
            aoConfirmar={() => enviar(salvarFornecedor)}
            carregando={enviando}
            textoConfirmar={enviando ? "Salvando..." : fornecedorEditando ? "Salvar alterações" : "Cadastrar fornecedor"}
          />
        </Form>
      </Modal>
    </div>
  );
};

export default Fornecedor;
