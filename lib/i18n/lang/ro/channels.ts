import type { Translation } from "../../types";
import type { en } from "../../ns/channels";

export const ro: Translation<typeof en> = {
  "navLabel": "Canale",
  "title": "Canale",
  "create": "Creați canal",
  "filter": "Filtrați canalele",
  "following": "Urmărite",
  "discover": "Descoperiți",
  "followingEmpty": "Canalele pe care le urmăriți vor apărea aici.",
  "discoverEmpty": "Nu există încă canale de descoperit.",
  "noMatch": "Niciun canal nu corespunde „{query}”.",
  "noPosts": "Nicio postare deocamdată",
  "picture": "Imagine",
  "unread": "Postări noi",
  "muted": "Pe silențios",
  "followers_one": "{count} urmăritor",
  "followers_other": "{count} de urmăritori",
  "followers_few": "{count} urmăritori",
  "follow": "Urmăriți",
  "emptyTitle": "Niciun canal deschis",
  "emptyText": "Un canal este un flux de postări pe care oamenii îl urmăresc ca să citească ce postați dumneavoastră. Alegeți unul din stânga sau creați-l pe al dumneavoastră.",
  "feed.ownerTag": "Canalul dumneavoastră",
  "feed.unfollow": "Nu mai urmăriți",
  "feed.mute": "Puneți canalul pe silențios",
  "feed.unmute": "Scoateți canalul de pe silențios",
  "feed.more": "Mai multe",
  "feed.copyLink": "Copiați linkul",
  "feed.linkCopied": "Linkul a fost copiat",
  "feed.linkFailed": "Linkul nu a putut fi copiat. Copiați-l din bara de adrese.",
  "feed.report": "Raportați canalul",
  "feed.followHint": "Urmăriți acest canal ca să-i citiți postările.",
  "feed.emptyOwner": "Nu s-a postat nimic încă. Persoanele care urmăresc acest canal vor vedea aici ce postați.",
  "feed.emptyFollower": "Nu s-a postat nimic încă.",
  "feed.missingTitle": "Canalul nu a fost găsit",
  "feed.missingText": "Verificați linkul sau alegeți alt canal.",
  "feed.unfollowTitle": "Nu mai urmăriți {name}?",
  "feed.unfollowText": "Nu veți mai vedea postările sale până când îl urmăriți din nou.",
  "feed.reportTitle": "Raportați {name}?",
  "feed.reportText": "Raportarea dumneavoastră ajunge la echipa Parley, care o va examina. Proprietarul canalului nu află cine a trimis-o.",
  "feed.reportSend": "Raportați",
  "feed.reported": "Mulțumim. Raportarea a fost trimisă.",
  "feed.followed": "Acum urmăriți {name}",
  "feed.unfollowed": "Nu mai urmăriți {name}",
  "feed.muted": "{name} este pe silențios",
  "feed.unmuted": "{name} nu mai este pe silențios",
  "post.picture": "Imagine de la {name}",
  "post.addReaction": "Adăugați o reacție",
  "post.chooseReaction": "Alegeți o reacție",
  "composer.placeholder": "Scrieți o postare",
  "composer.attach": "Atașați o imagine",
  "composer.remove": "Eliminați imaginea",
  "composer.post": "Postați",
  "composer.posting": "Se postează…",
  "create.title": "Creați un canal",
  "create.name": "Numele canalului",
  "create.description": "Descriere (opțional)",
  "create.visibility": "Cine îl poate găsi",
  "create.discoverable": "Poate fi descoperit",
  "create.discoverableText": "Apare în secțiunea Descoperiți pentru toți utilizatorii Parley.",
  "create.linkOnly": "Doar prin link de invitație",
  "create.linkOnlyText": "Doar persoanele care au linkul îl pot găsi.",
  "create.note": "Oricine urmărește acest canal poate citi postările. Postările nu sunt criptate cap-coadă ca în conversații.",
  "create.submit": "Creați",
  "create.creating": "Se creează…",
  "create.ready": "{name} este gata",
  "post.menu": "Opțiunile postării",
  "post.edit": "Editați",
  "post.editTitle": "Editați postarea",
  "post.editNote": "Urmăritorii vor vedea că a fost editată.",
  "post.edited": "Postare actualizată",
  "post.editedAt": "Editată · {time}",
  "post.deleteTitle": "Ștergeți această postare?",
  "post.deleteText": "Se șterge pentru toți cei care urmăresc acest canal, împreună cu reacțiile.",
  "post.deleted": "Postare ștearsă",
  "post.copied": "Copiat",
  "post.views_one": "Văzută de {count} urmăritor",
  "post.views_other": "Văzută de {count} de urmăritori",
  "post.views_few": "Văzută de {count} urmăritori",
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
