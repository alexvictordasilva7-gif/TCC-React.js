import styled from "styled-components";

/*
  Seção numerada dos formulários (mesmo visual do cadastro de Clientes & Pets).

  <SecaoForm numero={1} titulo="Dados do fornecedor" descricao="Texto curto opcional" acao={<botão opcional/>}>
    ...campos...
  </SecaoForm>
*/
export default function SecaoForm({ numero, titulo, descricao, acao, children }) {
  return (
    <Secao>
      <Titulo>
        <div>
          <legend>
            {numero ? `${numero}. ` : ""}
            {titulo}
          </legend>
          {descricao && <p>{descricao}</p>}
        </div>
        {acao}
      </Titulo>
      {children}
    </Secao>
  );
}

const Secao = styled.fieldset`
  border: none;
  margin: 0;
  padding: 0;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 14px;

  & + & {
    padding-top: 18px;
    border-top: 1px solid var(--ps-borda);
  }
`;

const Titulo = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;

  legend {
    float: none;
    margin: 0;
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: var(--ps-primaria);
  }

  p {
    margin: 2px 0 0;
    font-size: 13px;
    color: var(--ps-texto-suave);
  }
`;
