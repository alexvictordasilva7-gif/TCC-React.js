/*
  Máscaras dos campos de cadastro: limitam a quantidade de números
  e formatam enquanto o usuário digita.
*/

const soNumeros = (v) => String(v ?? "").replace(/\D/g, "");

// (11) 91234-5678 — no máximo 11 números (fixo com 10 também funciona)
export function mascaraTelefone(v) {
  const n = soNumeros(v).slice(0, 11);
  if (n.length <= 2) return n ? `(${n}` : "";
  if (n.length <= 6) return `(${n.slice(0, 2)}) ${n.slice(2)}`;
  if (n.length <= 10) return `(${n.slice(0, 2)}) ${n.slice(2, 6)}-${n.slice(6)}`;
  return `(${n.slice(0, 2)}) ${n.slice(2, 7)}-${n.slice(7)}`;
}

// 12.345.678/0001-90 — exatamente 14 números
export function mascaraCnpj(v) {
  const n = soNumeros(v).slice(0, 14);
  return n
    .replace(/^(\d{2})(\d)/, "$1.$2")
    .replace(/^(\d{2})\.(\d{3})(\d)/, "$1.$2.$3")
    .replace(/\.(\d{3})(\d)/, ".$1/$2")
    .replace(/(\d{4})(\d)/, "$1-$2");
}

// tamanho máximo do texto já formatado (para o maxLength do campo)
export const TAMANHO_TELEFONE = 15; // (11) 91234-5678
export const TAMANHO_CNPJ = 18; // 12.345.678/0001-90

/*
  Telefone completo (mesma ideia do CNPJ: se faltar número, não salva).
  - celular: 11 números, começando com 9 depois do DDD → (11) 91234-5678
  - fixo: 10 números, começando com 2 a 5 depois do DDD → (11) 3333-4444
*/
export function telefoneCompleto(v) {
  const n = soNumeros(v);
  if (n.length === 11) return n[2] === "9";
  if (n.length === 10) return "2345".includes(n[2]);
  return false;
}

export const AVISO_TELEFONE = "Telefone incompleto. Digite todos os números.";
