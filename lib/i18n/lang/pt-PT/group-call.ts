import type { Translation } from "../../types";
import type { en } from "../../ns/group-call";

export const ptPT: Translation<typeof en> = {
  gone: "Este grupo já não está nas suas conversas.",
  nothingHere: "Não há nenhuma chamada em curso neste grupo",
  "end.timeout": "Sem resposta",
  "end.permission": "Permita o acesso ao microfone e à câmara para entrar",
  "end.revoked": "A ligação da chamada foi revogada",
  "end.expired": "A ligação da chamada expirou",
  "banner.label": "Entrar na chamada de grupo",
  "banner.title": "Chamada de grupo em curso",
  "banner.count_one": "{count} pessoa na chamada",
  "banner.count_other": "{count} pessoas na chamada",
  "banner.join": "Entrar",
  "mini.label": "Chamada de grupo em curso",
  "mini.return": "Voltar à chamada de grupo em {name}",
  "incoming.label": "Chamada de grupo recebida",
  "incoming.voice": "Chamada de voz de grupo recebida",
  "incoming.video": "Chamada de vídeo de grupo recebida",
  "incoming.from": "{name} iniciou a chamada",
  "end.lobbyClosed": "A chamada terminou antes de poder entrar",
  "end.removed": "{name} removeu-o da chamada",
  "end.transferred": "Entrou nesta chamada noutro dispositivo",
};
