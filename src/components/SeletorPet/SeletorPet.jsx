import { PawPrint } from "lucide-react";
import SeletorBusca from "../SeletorBusca/SeletorBusca.jsx";

/*
  Escolha de pet com busca (usa a lista padrão SeletorBusca).
  Busca por nome do pet, tutor ou raça; lista em ordem alfabética.

  Uso:
    <SeletorPet
      texto="Pet"
      valor={petId}
      aoMudar={setPetId}
      opcoes={[{ valor: 1, pet: "Rex", tutor: "Alex", detalhe: "Labrador" }]}
    />
*/
export default function SeletorPet({ texto = "Pet", valor, aoMudar, opcoes = [], placeholder = "Escolha o pet" }) {
  return (
    <SeletorBusca
      texto={texto}
      valor={valor}
      aoMudar={aoMudar}
      placeholder={placeholder}
      Icone={PawPrint}
      ordenar
      textoBusca="Buscar pet, tutor ou raça..."
      nomeItens={["pet", "pets"]}
      vazio="Nenhum pet encontrado."
      opcoes={opcoes.map((o) => ({
        valor: o.valor,
        titulo: o.pet,
        subtitulo: [o.tutor, o.detalhe].filter(Boolean).join(" · "),
      }))}
    />
  );
}
