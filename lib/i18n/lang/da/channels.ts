import type { Translation } from "../../types";
import type { en } from "../../ns/channels";

export const da: Translation<typeof en> = {
  "navLabel": "Kanaler",
  "title": "Kanaler",
  "create": "Opret kanal",
  "filter": "Filtrér kanaler",
  "following": "Følger",
  "discover": "Udforsk",
  "followingEmpty": "Kanaler, du følger, vises her.",
  "discoverEmpty": "Der er endnu ingen kanaler at udforske.",
  "noMatch": "Ingen kanaler matcher „{query}“.",
  "noPosts": "Ingen opslag endnu",
  "picture": "Billede",
  "unread": "Nye opslag",
  "muted": "Lyd slået fra",
  "followers_one": "{count} følger",
  "followers_other": "{count} følgere",
  "follow": "Følg",
  "emptyTitle": "Ingen kanal åben",
  "emptyText": "En kanal er et feed, som folk følger for at læse, hvad du slår op. Vælg en til venstre, eller opret din egen.",
  "feed.ownerTag": "Din kanal",
  "feed.unfollow": "Følg ikke længere",
  "feed.mute": "Slå lyd fra for kanal",
  "feed.unmute": "Slå lyd til for kanal",
  "feed.more": "Mere",
  "feed.copyLink": "Kopiér link",
  "feed.linkCopied": "Link kopieret",
  "feed.linkFailed": "Linket kunne ikke kopieres. Kopiér det fra adresselinjen.",
  "feed.report": "Rapportér kanal",
  "feed.followHint": "Følg denne kanal for at læse dens opslag.",
  "feed.emptyOwner": "Der er ikke slået noget op endnu. De, der følger denne kanal, kan se det, du slår op her.",
  "feed.emptyFollower": "Der er ikke slået noget op endnu.",
  "feed.missingTitle": "Kanalen blev ikke fundet",
  "feed.missingText": "Tjek linket, eller vælg en anden kanal.",
  "feed.unfollowTitle": "Stop med at følge {name}?",
  "feed.unfollowText": "Du kan ikke se dens opslag, før du følger den igen.",
  "feed.reportTitle": "Rapportér {name}?",
  "feed.reportText": "Din rapport sendes til Parley-teamet, som gennemgår den. Kanalens ejer får ikke at vide, hvem der har sendt den.",
  "feed.reportSend": "Rapportér",
  "feed.reported": "Tak. Din rapport er sendt.",
  "feed.followed": "Du følger nu {name}",
  "feed.unfollowed": "Du følger ikke længere {name}",
  "feed.muted": "Lyden slået fra for {name}",
  "feed.unmuted": "Lyden slået til for {name}",
  "post.picture": "Billede fra {name}",
  "post.addReaction": "Tilføj en reaktion",
  "post.chooseReaction": "Vælg en reaktion",
  "composer.placeholder": "Skriv et opslag",
  "composer.attach": "Vedhæft et billede",
  "composer.remove": "Fjern billede",
  "composer.post": "Slå op",
  "composer.posting": "Slår op…",
  "create.title": "Opret kanal",
  "create.name": "Kanalnavn",
  "create.description": "Beskrivelse (valgfri)",
  "create.visibility": "Hvem kan finde den",
  "create.discoverable": "Kan opdages",
  "create.discoverableText": "Vises i Udforsk for alle på Parley.",
  "create.linkOnly": "Kun med invitationslink",
  "create.linkOnlyText": "Kun personer med linket kan finde den.",
  "create.note": "Alle, der følger denne kanal, kan læse dens opslag. Opslag er ikke end-to-end-krypterede som chats.",
  "create.submit": "Opret",
  "create.creating": "Opretter…",
  "create.ready": "{name} er klar",
  "post.menu": "Valg for opslag",
  "post.edit": "Redigér",
  "post.editTitle": "Redigér opslag",
  "post.editNote": "Følgere kan se, at det er redigeret.",
  "post.edited": "Opslag opdateret",
  "post.editedAt": "Redigeret · {time}",
  "post.deleteTitle": "Slet dette opslag?",
  "post.deleteText": "Det fjernes for alle, der følger denne kanal, sammen med reaktionerne.",
  "post.deleted": "Opslag slettet",
  "post.copied": "Kopieret",
  "post.views_one": "Set af {count} følger",
  "post.views_other": "Set af {count} følgere",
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
