import type { Translation } from "../../types";
import type { en } from "../../ns/channels";

export const sv: Translation<typeof en> = {
  "navLabel": "Kanaler",
  "title": "Kanaler",
  "create": "Skapa kanal",
  "filter": "Filtrera kanaler",
  "following": "Följer",
  "discover": "Upptäck",
  "followingEmpty": "Kanaler ni följer visas här.",
  "discoverEmpty": "Det finns inga kanaler att upptäcka än.",
  "noMatch": "Inga kanaler matchar ”{query}”.",
  "noPosts": "Inga inlägg än",
  "picture": "Bild",
  "unread": "Nya inlägg",
  "muted": "Tystad",
  "followers_one": "{count} följare",
  "followers_other": "{count} följare",
  "follow": "Följ",
  "emptyTitle": "Ingen kanal är öppen",
  "emptyText": "En kanal är ett flöde som människor följer för att läsa det ni publicerar. Välj en till vänster, eller skapa en egen.",
  "feed.ownerTag": "Er kanal",
  "feed.unfollow": "Sluta följa",
  "feed.mute": "Tysta kanalen",
  "feed.unmute": "Slå på ljudet för kanalen",
  "feed.more": "Mer",
  "feed.copyLink": "Kopiera länk",
  "feed.linkCopied": "Länk kopierad",
  "feed.linkFailed": "Det gick inte att kopiera länken. Kopiera den från adressfältet.",
  "feed.report": "Rapportera kanal",
  "feed.followHint": "Följ kanalen för att läsa dess inlägg.",
  "feed.emptyOwner": "Inget är publicerat än. De som följer kanalen ser det ni publicerar här.",
  "feed.emptyFollower": "Inget har publicerats än.",
  "feed.missingTitle": "Kanalen hittades inte",
  "feed.missingText": "Kontrollera länken eller välj en annan kanal.",
  "feed.unfollowTitle": "Sluta följa {name}?",
  "feed.unfollowText": "Ni ser inte kanalens inlägg förrän ni följer den igen.",
  "feed.reportTitle": "Rapportera {name}?",
  "feed.reportText": "Er rapport går till Parley-teamet för granskning. Kanalens ägare får inte veta vem som skickade den.",
  "feed.reportSend": "Rapportera",
  "feed.reported": "Tack. Er rapport har skickats.",
  "feed.followed": "Ni följer {name}",
  "feed.unfollowed": "Ni slutade följa {name}",
  "feed.muted": "{name} är tystad",
  "feed.unmuted": "{name} är inte tystad längre",
  "post.picture": "Bild från {name}",
  "post.addReaction": "Lägg till en reaktion",
  "post.chooseReaction": "Välj en reaktion",
  "composer.placeholder": "Skriv ett inlägg",
  "composer.attach": "Bifoga en bild",
  "composer.remove": "Ta bort bilden",
  "composer.post": "Publicera",
  "composer.posting": "Publicerar…",
  "create.title": "Skapa kanal",
  "create.name": "Kanalens namn",
  "create.description": "Beskrivning (valfritt)",
  "create.visibility": "Vem som kan hitta den",
  "create.discoverable": "Kan upptäckas",
  "create.discoverableText": "Visas under Upptäck för alla på Parley.",
  "create.linkOnly": "Bara med inbjudningslänk",
  "create.linkOnlyText": "Bara personer som har länken kan hitta den.",
  "create.note": "Alla som följer kanalen kan läsa dess inlägg. Inlägg är inte krypterade från början till slut som chattar.",
  "create.submit": "Skapa",
  "create.creating": "Skapar…",
  "create.ready": "{name} är klar",
  "post.menu": "Alternativ för inlägget",
  "post.edit": "Redigera",
  "post.editTitle": "Redigera inlägg",
  "post.editNote": "Följarna ser att det har redigerats.",
  "post.edited": "Inlägget uppdaterades",
  "post.editedAt": "Redigerat · {time}",
  "post.deleteTitle": "Ta bort inlägget?",
  "post.deleteText": "Det tas bort för alla som följer kanalen, tillsammans med reaktionerna.",
  "post.deleted": "Inlägget togs bort",
  "post.copied": "Kopierat",
  "post.views_one": "Sett av {count} följare",
  "post.views_other": "Sett av {count} följare",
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
