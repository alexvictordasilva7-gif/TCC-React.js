import { useCallback, useRef, useState } from "react";

/*
  Evita salvar duas vezes com clique duplo.
  Enquanto uma gravação está em andamento, novos cliques são ignorados
  e "enviando" fica true (use para desativar o botão).

  const [enviando, enviar] = useEnvio();
  <ModalRodape aoConfirmar={() => enviar(salvar)} carregando={enviando} />
*/
export default function useEnvio() {
  const emAndamento = useRef(false); // bloqueia na hora, antes da tela atualizar
  const [enviando, setEnviando] = useState(false);

  const enviar = useCallback(async (acao) => {
    if (emAndamento.current) return;
    emAndamento.current = true;
    setEnviando(true);
    try {
      return await acao();
    } finally {
      emAndamento.current = false;
      setEnviando(false);
    }
  }, []);

  return [enviando, enviar];
}
