import type { Translation } from "../../types";
import type { en } from "../../ns/auth";

export const fil: Translation<typeof en> = {
  "welcome.tagline": "Mga mensahe, tawag at update, lahat sa iisang tahimik na lugar.",
  "mode.label": "Uri ng account",
  "mode.signIn": "Mag-sign in",
  "mode.signUp": "Gumawa ng account",
  "field.name": "Ang iyong pangalan",
  "field.username": "Username", // en
  "field.usernameHint": "3–24 na letra, numero, tuldok o underscore",
  "field.phone": "Numero ng telepono (opsyonal)",
  "field.recoveryCode": "Recovery code", // en
  "field.password": "Password", // en
  "field.newPassword": "Bagong password",
  "field.passwordHint": "Password ({min} o higit pang character)",
  "field.newPasswordHint": "Bagong password ({min} o higit pang character)",
  "field.twoStep": "Two-step code", // en
  "passkey.signIn": "Mag-sign in gamit ang passkey",
  "field.twoStepHint": "6-digit na code mula sa iyong app",
  "submit.signIn": "Mag-sign in",
  "submit.signUp": "Gumawa ng account",
  "submit.reset": "I-reset ang password",
  "link.withCode": "Mag-link gamit ang code",
  "link.forgot": "Nakalimutan ang iyong password?",
  "link.backToSignIn": "Bumalik sa sign in",
  "recovery.title": "I-save ang iyong recovery code",
  "recovery.body": "Kapag nakalimutan ang iyong password, ito lang ang paraan para makabalik sa account. Isang beses lang ito ipapakita. Isulat ito o i-save sa ligtas na lugar.",
  "recovery.continue": "Na-save ko na",
  "recovery.download": "I-download",
  "recovery.fileNote": "Ingatan ang file na ito. Maibabalik ka ng code sa iyong account kapag nakalimutan ang password. Isang beses lang gumagana ang bawat code.",
  "recovery.hold": "Pindutin nang matagal para magpatuloy",
  "field.addMore": "Magdagdag ng {count} pa",
  "field.passwordRule": "Hindi bababa sa {min} na character",
  "field.showPassword": "Ipakita ang password",
  "field.hidePassword": "Itago ang password",
  "check.name": "Ilagay ang iyong pangalan.",
  "check.username": "Ilagay ang iyong username.",
  "check.password": "Ilagay ang iyong password.",
  "check.recoveryCode": "Ilagay ang na-save na recovery code.",
  "check.twoStep": "Ilagay ang code mula sa iyong authenticator app.",
  "recover.title": "I-reset ang iyong password",
  "recover.text": "Gamitin ang recovery code na na-save noong ginawa ang account, saka pumili ng bagong password.",
  "recover.nameFirst": "I-type muna ang username mo. Gumagana lang ang recovery code sa username na pagmamay-ari nito.",
  "recovery.downloaded": "Na-download",
  "field.birthDate": "Petsa ng kapanganakan",
  "field.birthDateHint": "Para sa mga taong 13 taong gulang pataas ang Parley. Sinusuri namin ang edad mo at hindi namin itinatago ang petsa ng kapanganakan mo.",
};
