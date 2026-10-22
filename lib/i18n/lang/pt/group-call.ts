import type { Translation } from "../../types";
import type { en } from "../../ns/group-call";

export const pt: Translation<typeof en> = {
  gone: "Este grupo não está mais nas suas conversas.",
  nothingHere: "Nenhuma ligação em andamento neste grupo",
  "end.timeout": "Sem resposta",
  "end.permission": "Permita o microfone e a câmera para entrar",
  "end.revoked": "O link de ligação foi revogado",
  "end.expired": "O link de ligação expirou",
  "banner.label": "Entrar na ligação em grupo",
  "banner.title": "Ligação em grupo em andamento",
  "banner.count_one": "{count} pessoa na ligação",
  "banner.count_other": "{count} pessoas na ligação",
  "banner.join": "Entrar",
  "mini.label": "Ligação em grupo em andamento",
  "mini.return": "Voltar para a ligação em grupo de {name}",
  "incoming.label": "Ligação em grupo recebida",
  "incoming.voice": "Ligação de voz em grupo recebida",
  "incoming.video": "Chamada de vídeo em grupo recebida",
  "incoming.from": "{name} iniciou a ligação",
  "end.lobbyClosed": "A ligação terminou antes de você poder entrar",
  "end.removed": "{name} removeu você da ligação",
  "end.transferred": "Você entrou nesta ligação em outro aparelho",
};
