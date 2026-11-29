import styled from "styled-components"
import { BiTrash } from "react-icons/bi";
import { FaRegEdit } from "react-icons/fa";

export const FiltroT = styled.div`
  margin:0;
`

export const Bcontainer = styled.div`
    display: flex;
    justify-content: end;
`
export const GapText = styled.div`
   margin: 20px;
   display: flex;
   flex-direction:column;
`

export const Hagendamentos = styled.div`
   display:flex;
   justify-content:space-between;
   margin-bottom:20px;
`
export const Celula = styled.span`
  padding: 12px 16px;
  border-bottom: 1px solid #eee;

  ${props => props.$cabecalho && `
    color: #888;
    text-transform: uppercase;
  `}

 
`;


/* ===== serviços do modal (mesmo visual dos cartões de pet do Clientes & Pets) ===== */
export const GradeServicos = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 10px;
`;

export const CartaoServico = styled.label`
  display: flex;
  align-items: flex-start;
  gap: 10px;
  margin: 0;
  padding: 14px 16px;
  border-radius: 16px;
  border: 1.5px solid ${({ $marcado }) => ($marcado ? "var(--ps-primaria)" : "var(--ps-borda)")};
  background: ${({ $marcado }) => ($marcado ? "var(--ps-primaria-clara)" : "var(--ps-superficie-2)")};
  cursor: pointer;
  transition: border-color 0.15s ease, background 0.15s ease;

  &:hover {
    border-color: var(--ps-primaria);
  }

  .nome {
    flex: 1;
    min-width: 0;

    strong {
      display: block;
      font-weight: 600;
      color: var(--ps-texto);
    }
    small {
      display: block;
      color: var(--ps-texto-suave);
    }
  }

  .preco {
    font-weight: 700;
    white-space: nowrap;
    color: var(--ps-texto);
  }
`;
