import styled from "styled-components";
import { forwardRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";

/*
  Funciona como o NavLink (classe "active" na página atual), mas é um <button>:
  assim o navegador não mostra o endereço (localhost:5173/...) no canto
  inferior esquerdo ao passar o mouse nos módulos.
*/
const NavLink = forwardRef(function BotaoRota({ to, className, children, onClick, ...resto }, ref) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const ativo = pathname.toLowerCase() === String(to).toLowerCase();
  return (
    <button
      ref={ref}
      type="button"
      className={[className, ativo ? "active" : ""].filter(Boolean).join(" ")}
      aria-current={ativo ? "page" : undefined}
      onClick={(e) => {
        onClick?.(e);
        if (!ativo) navigate(to);
      }}
      {...resto}
    >
      {children}
    </button>
  );
});

const LARGURA_ABERTA = "248px";
const LARGURA_RECOLHIDA = "84px";

export const SideBarContainer = styled.aside`
  width: ${({ $recolhida }) => ($recolhida ? LARGURA_RECOLHIDA : LARGURA_ABERTA)};
  flex: 0 0 ${({ $recolhida }) => ($recolhida ? LARGURA_RECOLHIDA : LARGURA_ABERTA)};
  transition: width 0.25s ease, flex-basis 0.25s ease;

  position: sticky;
  top: 0;
  height: 100vh;
  align-self: flex-start; /* impede o flex de esticar a sidebar junto com o conteúdo */

  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: var(--ps-degrade-menu);
  color: #fff;
`;

export const LogoContainer = styled.div`
  display: flex;
  align-items: center;
  justify-content: ${({ $recolhida }) => ($recolhida ? "center" : "flex-start")};
  gap: 12px;
  padding: ${({ $recolhida }) => ($recolhida ? "16px 0" : "22px 18px")};
  border-bottom: 1px solid rgba(255, 255, 255, 0.14);
  min-height: ${({ $recolhida }) => ($recolhida ? "76px" : "88px")};
`;

export const Icon = styled.button`
  position: relative;
  flex-shrink: 0;
  width: 44px;
  height: 44px;
  border: none;
  border-radius: 14px;
  background: #ffd36b;
  color: #1b1f33;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: transform 0.15s ease;

  &:hover {
    transform: scale(1.06);
  }
  &:focus-visible {
    outline: 3px solid rgba(255, 255, 255, 0.7);
    outline-offset: 2px;
  }
  &::after {
    content: "";
    position: absolute;
    top: -3px;
    right: -3px;
    width: 12px;
    height: 12px;
    border-radius: 50%;
    background: #ff8a65;
    border: 2px solid #3d5cf2;
  }
`;

export const Marca = styled.div`
  display: flex;
  flex-direction: column;
  min-width: 0;

  strong {
    font-family: var(--ps-fonte-titulo);
    font-size: 19px;
    font-weight: 900;
    line-height: 1.1;
    white-space: nowrap;
  }
  span {
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    opacity: 0.8;
    white-space: nowrap;
  }
`;

export const Secao = styled.span`
  display: block;
  padding: 18px 22px 6px;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: rgba(255, 255, 255, 0.6);
  white-space: nowrap;
`;

export const SideBardiv = styled.nav`
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: ${({ $recolhida }) => ($recolhida ? "10px 12px" : "4px 12px")};
  flex: 1;
  min-height: 0;
  overflow-y: auto;

  /* sem barra de rolagem visível (continua rolando com a roda do mouse) */
  scrollbar-width: none;
  &::-webkit-scrollbar {
    display: none;
  }

  /* esmaecido nas bordas só quando há itens escondidos */
  ${({ $sombraTopo, $sombraBase }) => {
    if (!$sombraTopo && !$sombraBase) return "";
    const topo = $sombraTopo ? "transparent 0, #000 28px" : "#000 0";
    const base = $sombraBase ? "#000 calc(100% - 28px), transparent 100%" : "#000 100%";
    const mascara = `linear-gradient(to bottom, ${topo}, ${base})`;
    return `-webkit-mask-image: ${mascara}; mask-image: ${mascara};`;
  }}
`;

export const Nlink = styled(NavLink)`
  border: none;
  background: none;
  font-family: inherit;
  cursor: pointer;
  position: relative;
  display: flex;
  gap: 12px;
  align-items: center;
  justify-content: ${({ $recolhida }) => ($recolhida ? "center" : "flex-start")};
  min-height: ${({ $recolhida }) => ($recolhida ? "40px" : "46px")};
  padding: 0 ${({ $recolhida }) => ($recolhida ? "0" : "14px")};
  border-radius: 14px;
  color: rgba(255, 255, 255, 0.86);
  font-size: 15px;
  font-weight: 600;
  text-decoration: none;
  white-space: nowrap;
  overflow: hidden;
  transition: background 0.15s ease, color 0.15s ease;

  svg {
    flex-shrink: 0;
  }

  &:hover {
    background: rgba(255, 255, 255, 0.12);
    color: #fff;
  }

  &.active {
    background: #fff;
    color: #1d5bf0;
    box-shadow: 0 8px 20px rgba(10, 20, 80, 0.25);
  }

  [data-bs-theme="dark"] &.active {
    background: rgba(255, 255, 255, 0.95);
    color: #2a4fd6;
  }

  &:focus-visible {
    outline: 3px solid rgba(255, 255, 255, 0.7);
    outline-offset: 2px;
  }
`;

export const Rodape = styled.div`
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 10px 12px 12px;
  border-top: 1px solid rgba(255, 255, 255, 0.14);
`;

export const ProfileContainer = styled.div`
  display: flex;
  flex-direction: ${({ $recolhida }) => ($recolhida ? "column" : "row")};
  align-items: center;
  gap: ${({ $recolhida }) => ($recolhida ? "4px" : "2px")};
  padding: ${({ $recolhida }) => ($recolhida ? "8px 6px" : "10px 6px 10px 8px")};
  border-radius: 18px;
  background: rgba(255, 255, 255, 0.12);
`;

/* avatar com as iniciais: também abre o perfil */
export const ProfileAvatar = styled(NavLink)`
  border: none;
  background: none;
  font-family: inherit;
  cursor: pointer;
  flex-shrink: 0;
  text-decoration: none;
  cursor: pointer;
  transition: transform 0.15s ease, background 0.15s ease, box-shadow 0.15s ease;

  &:hover,
  &.active {
    background: rgba(255, 255, 255, 0.28);
    color: #fff;
    transform: scale(1.06);
  }

  &:focus-visible {
    outline: none;
    box-shadow: 0 0 0 3px rgba(255, 211, 107, 0.55);
  }

  width: 40px;
  height: 40px;
  border-radius: 50%;
  border: 2px solid #ffd36b;
  background: rgba(255, 255, 255, 0.15);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  font-weight: 800;
`;

export const ProfileInfo = styled.div`
  display: flex;
  flex-direction: column;
  flex: 1;
  min-width: 0;
  margin-left: 4px;

  strong {
    font-size: 14px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  span {
    font-size: 11px;
    opacity: 0.75;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
`;

export const BotaoSair = styled.button`
  flex-shrink: 0;
  width: 32px;
  height: 32px;
  border: none;
  border-radius: 10px;
  background: transparent;
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;

  &:hover {
    background: rgba(255, 255, 255, 0.16);
  }
  &:focus-visible {
    outline: 3px solid rgba(255, 255, 255, 0.7);
    outline-offset: 2px;
  }
`;

/* avatar + nome levam para a tela Meu perfil */
export const LinkPerfil = styled(NavLink)`
  border: none;
  background: none;
  font-family: inherit;
  cursor: pointer;
  display: flex;
  flex-direction: ${({ $recolhida }) => ($recolhida ? "column" : "row")};
  align-items: center;
  gap: 6px;
  flex: 1;
  min-width: 0;
  padding: 2px;
  border-radius: 14px;
  color: inherit;
  text-decoration: none;
  transition: background 0.15s ease;

  &:hover,
  &.active {
    color: inherit;
    background: rgba(255, 255, 255, 0.14);
  }

  &:focus-visible {
    outline: 2px solid #ffd36b;
    outline-offset: 2px;
  }
`;

/* nome e e-mail no rodapé (só exibição) */
export const UsuarioRodape = styled.div`
  display: flex;
  flex-direction: ${({ $recolhida }) => ($recolhida ? "column" : "row")};
  align-items: center;
  gap: 8px;
  flex: 1;
  min-width: 0;
  padding: 2px;
`;

/* ícone de perfil no rodapé: leva para /Perfil */
export const BotaoPerfil = styled(NavLink)`
  border: none;
  background: none;
  font-family: inherit;
  cursor: pointer;
  flex-shrink: 0;
  width: 32px;
  height: 32px;
  border-radius: 10px;
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.15s ease;

  &:hover,
  &.active {
    background: rgba(255, 255, 255, 0.2);
    color: #fff;
  }
`;


