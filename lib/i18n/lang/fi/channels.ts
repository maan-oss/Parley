import type { Translation } from "../../types";
import type { en } from "../../ns/channels";

export const fi: Translation<typeof en> = {
  "navLabel": "Kanavat",
  "title": "Kanavat",
  "create": "Luo kanava",
  "filter": "Suodata kanavia",
  "following": "Seuratut",
  "discover": "Löydä",
  "followingEmpty": "Seuraamanne kanavat näkyvät täällä.",
  "discoverEmpty": "Löydettäviä kanavia ei ole vielä.",
  "noMatch": "Mikään kanava ei vastaa hakua ”{query}”.",
  "noPosts": "Ei vielä julkaisuja",
  "picture": "Kuva",
  "unread": "Uudet julkaisut",
  "muted": "Mykistetty",
  "followers_one": "{count} seuraaja",
  "followers_other": "{count} seuraajaa",
  "follow": "Seuraa",
  "emptyTitle": "Mitään kanavaa ei ole auki",
  "emptyText": "Kanava on syöte, jota ihmiset seuraavat lukeakseen julkaisemanne. Valitse kanava vasemmalta tai luo oma.",
  "feed.ownerTag": "Teidän kanavanne",
  "feed.unfollow": "Lopeta seuraaminen",
  "feed.mute": "Mykistä kanava",
  "feed.unmute": "Poista kanavan mykistys",
  "feed.more": "Lisää",
  "feed.copyLink": "Kopioi linkki",
  "feed.linkCopied": "Linkki kopioitu",
  "feed.linkFailed": "Linkin kopiointi ei onnistunut. Kopioi se osoiteriviltä.",
  "feed.report": "Ilmianna kanava",
  "feed.followHint": "Seuraa kanavaa lukeaksenne sen julkaisuja.",
  "feed.emptyOwner": "Mitään ei ole vielä julkaistu. Kanavan seuraajat näkevät täällä julkaisemanne.",
  "feed.emptyFollower": "Mitään ei ole vielä julkaistu.",
  "feed.missingTitle": "Kanavaa ei löytynyt",
  "feed.missingText": "Tarkista linkki tai valitse toinen kanava.",
  "feed.unfollowTitle": "Lopetetaanko kanavan {name} seuraaminen?",
  "feed.unfollowText": "Ette näe sen julkaisuja, ennen kuin alatte seurata sitä uudelleen.",
  "feed.reportTitle": "Ilmiannetaanko {name}?",
  "feed.reportText": "Ilmoituksenne menee Parleyn tiimille tarkistettavaksi. Kanavan omistajalle ei kerrota, kuka sen lähetti.",
  "feed.reportSend": "Ilmianna",
  "feed.reported": "Kiitos. Ilmoituksenne on lähetetty.",
  "feed.followed": "Seuraatte kanavaa {name}",
  "feed.unfollowed": "Lopetitte kanavan {name} seuraamisen",
  "feed.muted": "{name} mykistetty",
  "feed.unmuted": "Kanavan {name} mykistys poistettu",
  "post.picture": "Kuva kanavalta {name}",
  "post.addReaction": "Lisää reaktio",
  "post.chooseReaction": "Valitse reaktio",
  "composer.placeholder": "Kirjoita julkaisu",
  "composer.attach": "Liitä kuva",
  "composer.remove": "Poista kuva",
  "composer.post": "Julkaise",
  "composer.posting": "Julkaistaan…",
  "create.title": "Luo kanava",
  "create.name": "Kanavan nimi",
  "create.description": "Kuvaus (valinnainen)",
  "create.visibility": "Kuka voi löytää sen",
  "create.discoverable": "Löydettävissä",
  "create.discoverableText": "Näkyy Löydä-osiossa kaikille Parleyn käyttäjille.",
  "create.linkOnly": "Vain kutsulinkillä",
  "create.linkOnlyText": "Vain linkin saaneet voivat löytää sen.",
  "create.note": "Kaikki kanavan seuraajat voivat lukea sen julkaisuja. Julkaisuja ei ole salattu päästä päähän niin kuin keskusteluja.",
  "create.submit": "Luo",
  "create.creating": "Luodaan…",
  "create.ready": "{name} on valmis",
  "post.menu": "Julkaisun vaihtoehdot",
  "post.edit": "Muokkaa",
  "post.editTitle": "Muokkaa julkaisua",
  "post.editNote": "Seuraajat näkevät, että julkaisua on muokattu.",
  "post.edited": "Julkaisu päivitetty",
  "post.editedAt": "Muokattu · {time}",
  "post.deleteTitle": "Poistetaanko tämä julkaisu?",
  "post.deleteText": "Se poistetaan kaikilta kanavan seuraajilta reaktioineen.",
  "post.deleted": "Julkaisu poistettu",
  "post.copied": "Kopioitu",
  "post.views_one": "Nähnyt {count} seuraaja",
  "post.views_other": "Nähnyt {count} seuraajaa",
  "pollPreview": "Poll: {question}", // en
  "feed.adminTag": "You’re an admin", // en
  "post.comment": "Comment", // en
  "post.comments_one": "{count} comment", // en
  "post.comments_other": "{count} comments", // en
  "composer.add": "Add a picture or a poll", // en
  "composer.addPoll": "Add a poll", // en
  "composer.editPoll": "Edit poll", // en
  "composer.removePoll": "Remove poll", // en
  "composer.pollOptions_one": "{count} option", // en
  "composer.pollOptions_other": "{count} options", // en
  "composer.schedule": "Schedule post", // en
  "poll.voters_one": "{count} person voted", // en
  "poll.voters_other": "{count} people voted", // en
  "poll.voteToSee": "Vote to see the results", // en
  "poll.totalsOnly": "Results show totals. Nobody sees who voted.", // en
  "poll.sameOption": "Two options are the same. Change one of them.", // en
  "poll.endsNote": "Counted from when the post goes out.", // en
  "poll.privacy": "Votes are anonymous: the owner and admins see how many picked each option, never who. Like the rest of a channel, votes aren’t end-to-end encrypted.", // en
  "poll.attach": "Add to post", // en
  "poll.update": "Update poll", // en
  "comments.title": "Comments", // en
  "comments.placeholder": "Write a comment", // en
  "comments.send": "Send comment", // en
  "comments.you": "You", // en
  "comments.ownerTag": "Owner", // en
  "comments.adminTag": "Admin", // en
  "comments.options": "Comment options", // en
  "comments.report": "Report comment", // en
  "comments.emptyTitle": "No comments yet", // en
  "comments.emptyText": "Be the first to say something about this post.", // en
  "comments.deleteTitle": "Delete this comment?", // en
  "comments.deleteOwnText": "It’s removed for everyone who follows this channel.", // en
  "comments.deleteText": "{name}’s comment is removed for everyone who follows this channel.", // en
  "comments.deleted": "Comment deleted", // en
  "comments.reportTitle": "Report this comment?", // en
  "comments.reportText": "Your report goes to the Parley team to review, with the comment’s words. Its author isn’t told who sent it.", // en
  "scheduled.title": "Scheduled", // en
  "scheduled.sheetTitle": "Schedule post", // en
  "scheduled.editTitle": "Edit scheduled post", // en
  "scheduled.today": "Today", // en
  "scheduled.tomorrow": "Tomorrow", // en
  "scheduled.goesAt": "Posts {when}", // en
  "scheduled.options": "Scheduled post options", // en
  "scheduled.edit": "Edit", // en
  "scheduled.postNow": "Post now", // en
  "scheduled.cancel": "Cancel post", // en
  "scheduled.all": "Show all {n}", // en
  "scheduled.fewer": "Show fewer", // en
  "scheduled.cancelTitle": "Cancel this scheduled post?", // en
  "scheduled.cancelText": "It won’t be posted, and a picture attached to it is deleted.", // en
  "scheduled.cancelConfirm": "Cancel post", // en
  "scheduled.words": "Words of the post", // en
  "scheduled.keeps": "Its picture or poll stays as it was scheduled.", // en
  "scheduled.note": "Parley posts it at the time you choose, even if you’ve closed the app. Followers see it then, not before.", // en
  "scheduled.saveAt": "Save for {when}", // en
  "scheduled.booked": "Scheduled for {when}", // en
  "scheduled.saved": "Scheduled post updated", // en
  "scheduled.posted": "Posted", // en
  "scheduled.cancelled": "Scheduled post cancelled", // en
  "info.title": "Channel info", // en
  "info.summary": "Channel · {followers}", // en
  "info.insightsText": "Followers, views and most seen posts", // en
  "info.comments": "Comments", // en
  "info.allowComments": "Allow comments", // en
  "info.commentsNote": "Followers can comment on every post. You and your admins can delete any comment. Turned off, comments are hidden, not deleted.", // en
  "info.commentsOn": "Comments are on", // en
  "info.commentsOffDone": "Comments are off", // en
  "info.admins": "Admins", // en
  "info.adminsNote": "Admins can post, schedule posts, delete comments and see insights. A channel can have up to {max}.", // en
  "info.addAdmin": "Add admin", // en
  "info.removeAdmin": "Remove {name} as admin", // en
  "info.removeTitle": "Remove {name} as admin?", // en
  "info.removeText": "They keep following the channel, but can no longer post, delete comments or see insights. Posts they scheduled won’t go out.", // en
  "info.remove": "Remove", // en
  "info.adminAdded": "{name} is now an admin", // en
  "info.adminRemoved": "{name} is no longer an admin", // en
  "info.searchFollowers": "Search followers", // en
  "info.noFollowers": "Nobody else follows this channel yet.", // en
  "info.noFollowerMatch": "No followers match that.", // en
  "info.privacy": "A channel’s posts, comments and votes are kept on Parley’s servers so its followers can read them. Unlike your chats, they aren’t end-to-end encrypted.", // en
  "insights.title": "Insights", // en
  "insights.span": "Time span", // en
  "insights.week": "7 days", // en
  "insights.month": "30 days", // en
  "insights.lastWeek": "Last 7 days", // en
  "insights.lastMonth": "Last 30 days", // en
  "insights.followers": "Followers", // en
  "insights.changeWeek": "{change} in the last 7 days", // en
  "insights.changeMonth": "{change} in the last 30 days", // en
  "insights.views": "Views", // en
  "insights.reactions": "Reactions", // en
  "insights.comments": "Comments", // en
  "insights.daily": "Views per day", // en
  "insights.today": "Today", // en
  "insights.dayViews_one": "{day}: {count} view", // en
  "insights.dayViews_other": "{day}: {count} views", // en
  "insights.spanViews_one": "{count} view", // en
  "insights.spanViews_other": "{count} views", // en
  "insights.top": "Most seen posts, last 30 days", // en
  "insights.noPosts": "Nothing has been posted in the last 30 days.", // en
  "insights.note": "Views count each follower once per post; your own visits and your admins’ aren’t counted. The numbers start from when Parley began keeping them.", // en
};
