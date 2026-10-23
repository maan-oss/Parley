import type { Translation } from "../../types";
import type { en } from "../../ns/notices";

export const pt: Translation<typeof en> = {
  created: "{who} criou o grupo “{name}”",
  createdYou: "Você criou o grupo “{name}”",
  added: "{who} adicionou {names}",
  addedYou: "Você adicionou {names}",
  addedYouTo: "{who} adicionou você",
  joinedByLink: "{who} entrou usando um link de convite",
  joinedByLinkYou: "Você entrou usando um link de convite",
  left: "{who} saiu",
  leftYou: "Você saiu",
  removed: "{who} removeu {them}",
  removedYou: "Você removeu {them}",
  removedYouBy: "{who} removeu você",
  madeYouAdmin: "{who} tornou você admin",
  dismissedYouAdmin: "{who} removeu você como admin",
  noLongerAdmin: "Você não é mais admin",
  nowAdmin: "Agora você é admin",
  renamed: "{who} mudou o nome do grupo para “{name}”",
  renamedYou: "Você mudou o nome do grupo para “{name}”",
  createdSecret: "{who} criou o grupo",
  createdSecretYou: "Você criou o grupo",
  renamedSecret: "{who} mudou o nome do grupo",
  renamedSecretYou: "Você mudou o nome do grupo",
  descriptionChanged: "{who} mudou a descrição do grupo",
  descriptionChangedYou: "Você mudou a descrição do grupo",
  descriptionDeleted: "{who} apagou a descrição do grupo",
  descriptionDeletedYou: "Você apagou a descrição do grupo",
  photoChanged: "{who} mudou a foto do grupo",
  photoChangedYou: "Você mudou a foto do grupo",
  photoRemoved: "{who} removeu a foto do grupo",
  photoRemovedYou: "Você removeu a foto do grupo",
  channelPhotoChanged: "{who} mudou a foto do canal",
  channelPhotoChangedYou: "Você mudou a foto do canal",
  channelPhotoRemoved: "{who} removeu a foto do canal",
  channelPhotoRemovedYou: "Você removeu a foto do canal",
  "rule.sendAdmins": "{who} mudou as configurações do grupo: agora só os admins podem enviar mensagens",
  "rule.sendAdminsYou": "Você mudou as configurações do grupo: agora só os admins podem enviar mensagens",
  "rule.sendAll": "{who} mudou as configurações do grupo: agora todos os membros podem enviar mensagens",
  "rule.sendAllYou": "Você mudou as configurações do grupo: agora todos os membros podem enviar mensagens",
  "rule.editInfoAdmins": "{who} mudou as configurações do grupo: agora só os admins podem editar os dados do grupo",
  "rule.editInfoAdminsYou": "Você mudou as configurações do grupo: agora só os admins podem editar os dados do grupo",
  "rule.editInfoAll": "{who} mudou as configurações do grupo: agora todos os membros podem editar os dados do grupo",
  "rule.editInfoAllYou": "Você mudou as configurações do grupo: agora todos os membros podem editar os dados do grupo",
  "rule.addMembersAdmins": "{who} mudou as configurações do grupo: agora só os admins podem adicionar pessoas",
  "rule.addMembersAdminsYou": "Você mudou as configurações do grupo: agora só os admins podem adicionar pessoas",
  "rule.addMembersAll": "{who} mudou as configurações do grupo: agora todos os membros podem adicionar pessoas",
  "rule.addMembersAllYou": "Você mudou as configurações do grupo: agora todos os membros podem adicionar pessoas",
  "rule.tagsAdmins": "{who} changed this group's settings to allow only admins to set member tags", // en
  "rule.tagsAdminsYou": "You changed this group's settings to allow only admins to set member tags", // en
  "rule.tagsAll": "{who} changed this group's settings to allow all members to set their own member tag", // en
  "rule.tagsAllYou": "You changed this group's settings to allow all members to set their own member tag", // en
  "historyShared": "{who} shared recent messages with {names}", // en
  "historySharedYou": "You shared recent messages with {names}", // en
  "historySharedWithYou": "{who} shared recent messages with you", // en
};
