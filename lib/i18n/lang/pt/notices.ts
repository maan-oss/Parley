import type { Translation } from "../../types";
import type { en } from "../../ns/notices";

export const pt: Translation<typeof en> = {
  "created": "{who} criou o grupo “{name}”",
  "createdYou": "Você criou o grupo “{name}”",
  "added": "{who} adicionou {names}",
  "addedYou": "Você adicionou {names}",
  "addedYouTo": "{who} adicionou você",
  "joinedByLink": "{who} entrou usando um link de convite",
  "joinedByLinkYou": "Você entrou usando um link de convite",
  "left": "{who} saiu",
  "leftYou": "Você saiu",
  "removed": "{who} removeu {them}",
  "removedYou": "Você removeu {them}",
  "removedYouBy": "{who} removeu você",
  "madeYouAdmin": "{who} tornou você admin",
  "dismissedYouAdmin": "{who} removeu você como admin",
  "noLongerAdmin": "Você não é mais admin",
  "nowAdmin": "Agora você é admin",
  "renamed": "{who} mudou o nome do grupo para “{name}”",
  "renamedYou": "Você mudou o nome do grupo para “{name}”",
  "createdSecret": "{who} criou o grupo",
  "createdSecretYou": "Você criou o grupo",
  "renamedSecret": "{who} mudou o nome do grupo",
  "renamedSecretYou": "Você mudou o nome do grupo",
  "descriptionChanged": "{who} mudou a descrição do grupo",
  "descriptionChangedYou": "Você mudou a descrição do grupo",
  "descriptionDeleted": "{who} apagou a descrição do grupo",
  "descriptionDeletedYou": "Você apagou a descrição do grupo",
  "photoChanged": "{who} mudou a foto do grupo",
  "photoChangedYou": "Você mudou a foto do grupo",
  "photoRemoved": "{who} removeu a foto do grupo",
  "photoRemovedYou": "Você removeu a foto do grupo",
  "channelPhotoChanged": "{who} mudou a foto do canal",
  "channelPhotoChangedYou": "Você mudou a foto do canal",
  "channelPhotoRemoved": "{who} removeu a foto do canal",
  "channelPhotoRemovedYou": "Você removeu a foto do canal",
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
  "rule.tagsAdmins": "{who} mudou as configurações do grupo para permitir que só admins definam etiquetas de membro",
  "rule.tagsAdminsYou": "Você mudou as configurações do grupo para permitir que só admins definam etiquetas de membro",
  "rule.tagsAll": "{who} mudou as configurações do grupo para permitir que todos os membros definam a própria etiqueta de membro",
  "rule.tagsAllYou": "Você mudou as configurações do grupo para permitir que todos os membros definam a própria etiqueta de membro",
  "historyShared": "{who} compartilhou mensagens recentes com {names}",
  "historySharedYou": "Você compartilhou mensagens recentes com {names}",
  "historySharedWithYou": "{who} compartilhou mensagens recentes com você",
  "rule.viralAdmins": "{who} changed this group's settings to allow only admins to share messages forwarded many times", // en
  "rule.viralAdminsYou": "You changed this group's settings to allow only admins to share messages forwarded many times", // en
  "rule.viralAll": "{who} changed this group's settings to allow all members to share messages forwarded many times", // en
  "rule.viralAllYou": "You changed this group's settings to allow all members to share messages forwarded many times", // en
  "family.started": "You now supervise {teen}’s account. Alerts about it come here. You can’t see their messages.", // en
  "family.startedTeen": "{parent} now supervises your account. They can’t read your messages or see who you talk to. Settings → Family shows exactly what they can see.", // en
  "family.changed": "You changed {teen}’s family settings", // en
  "family.changedTeen": "{parent} changed your family settings. Settings → Family shows them.", // en
  "family.inGroup_one": "{teen} is now in a group of {count} person", // en
  "family.inGroup_other": "{teen} is now in a group of {count} people", // en
  "family.inGroupTeen_one": "{parent} was told you’re now in a group of {count} person", // en
  "family.inGroupTeen_other": "{parent} was told you’re now in a group of {count} people", // en
  "family.leftGroup_one": "{teen} left a group of {count} person", // en
  "family.leftGroup_other": "{teen} left a group of {count} people", // en
  "family.leftGroupTeen_one": "{parent} was told you left a group of {count} person", // en
  "family.leftGroupTeen_other": "{parent} was told you left a group of {count} people", // en
  "family.removedGroup_one": "{teen} was removed from a group of {count} person", // en
  "family.removedGroup_other": "{teen} was removed from a group of {count} people", // en
  "family.removedGroupTeen_one": "{parent} was told you were removed from a group of {count} person", // en
  "family.removedGroupTeen_other": "{parent} was told you were removed from a group of {count} people", // en
  "family.groupSize": "A group {teen} is in has reached {size} people", // en
  "family.groupSizeTeen": "{parent} was told a group you’re in has reached {size} people", // en
  "family.request": "{teen} got a message request", // en
  "family.requestTeen": "{parent} was told you got a message request", // en
  "family.askMessage": "Someone new wants to message {teen}. Open Settings → Family to say yes or no.", // en
  "family.askMessageTeen": "Someone new wants to message you. {parent} was asked to say yes or no first.", // en
  "family.askGroup_one": "Someone wants to add {teen} to a group of {count} person. Open Settings → Family to say yes or no.", // en
  "family.askGroup_other": "Someone wants to add {teen} to a group of {count} people. Open Settings → Family to say yes or no.", // en
  "family.askGroupTeen_one": "Someone wants to add you to a group of {count} person. {parent} was asked to say yes or no first.", // en
  "family.askGroupTeen_other": "Someone wants to add you to a group of {count} people. {parent} was asked to say yes or no first.", // en
  "family.allowedMessage": "You said yes to a message request for {teen}. It’s theirs to accept or not.", // en
  "family.allowedMessageTeen": "{parent} said yes to a message request. It’s in your message requests, for you to accept or not.", // en
  "family.declinedMessage": "You said no to a message request for {teen}", // en
  "family.declinedMessageTeen": "{parent} said no to a message request for you", // en
  "family.allowedGroup": "You said yes to adding {teen} to a group", // en
  "family.allowedGroupTeen": "{parent} said yes to adding you to a group", // en
  "family.declinedGroup": "You said no to adding {teen} to a group", // en
  "family.declinedGroupTeen": "{parent} said no to adding you to a group", // en
  "family.endAsked": "{teen} asked to end supervision. It ends in 7 days, or now if you agree in Settings → Family.", // en
  "family.endAskedTeen": "You asked to end supervision, and {parent} was told. It ends in 7 days, or sooner if they agree.", // en
  "family.endKept": "{teen} chose to keep supervision", // en
  "family.endKeptTeen": "You chose to keep supervision, and {parent} was told", // en
  "family.ended": "Supervision of {teen}’s account has ended. Their settings are theirs to change again.", // en
  "family.endedTeen": "Supervision by {parent} has ended. Your settings are yours to change again.", // en
};
