import type { Translation } from "../../types";
import type { en } from "../../ns/channels";

export const nl: Translation<typeof en> = {
  "navLabel": "Kanalen",
  "title": "Kanalen",
  "create": "Kanaal maken",
  "filter": "Kanalen filteren",
  "following": "Gevolgd",
  "discover": "Ontdekken",
  "followingEmpty": "Kanalen die u volgt, verschijnen hier.",
  "discoverEmpty": "Er zijn nog geen kanalen om te ontdekken.",
  "noMatch": "Geen kanalen komen overeen met “{query}”.",
  "noPosts": "Nog geen posts",
  "picture": "Afbeelding",
  "unread": "Nieuwe posts",
  "muted": "Gedempt",
  "followers_one": "{count} volger",
  "followers_other": "{count} volgers",
  "follow": "Volgen",
  "emptyTitle": "Geen kanaal geopend",
  "emptyText": "Een kanaal is een feed die mensen volgen om te lezen wat u plaatst. Kies er links een of maak uw eigen kanaal.",
  "feed.ownerTag": "Uw kanaal",
  "feed.unfollow": "Ontvolgen",
  "feed.mute": "Kanaal dempen",
  "feed.unmute": "Dempen van kanaal opheffen",
  "feed.more": "Meer",
  "feed.copyLink": "Link kopiëren",
  "feed.linkCopied": "Link gekopieerd",
  "feed.linkFailed": "Kopiëren van de link is niet gelukt. Kopieer hem uit de adresbalk.",
  "feed.report": "Kanaal melden",
  "feed.followHint": "Volg dit kanaal om de posts te lezen.",
  "feed.emptyOwner": "Er is nog niets geplaatst. Mensen die dit kanaal volgen, zien hier wat u plaatst.",
  "feed.emptyFollower": "Er is nog niets geplaatst.",
  "feed.missingTitle": "Kanaal niet gevonden",
  "feed.missingText": "Controleer de link of kies een ander kanaal.",
  "feed.unfollowTitle": "{name} ontvolgen?",
  "feed.unfollowText": "U ziet de posts niet meer totdat u het kanaal opnieuw volgt.",
  "feed.reportTitle": "{name} melden?",
  "feed.reportText": "Uw melding gaat naar het Parley-team ter beoordeling. De eigenaar van het kanaal hoort niet wie de melding heeft gedaan.",
  "feed.reportSend": "Melden",
  "feed.reported": "Bedankt. Uw melding is verzonden.",
  "feed.followed": "U volgt nu {name}",
  "feed.unfollowed": "U volgt {name} niet meer",
  "feed.muted": "{name} gedempt",
  "feed.unmuted": "Dempen van {name} opgeheven",
  "post.picture": "Afbeelding van {name}",
  "post.addReaction": "Een reactie toevoegen",
  "post.chooseReaction": "Kies een reactie",
  "composer.placeholder": "Schrijf een post",
  "composer.attach": "Een afbeelding toevoegen",
  "composer.remove": "Afbeelding verwijderen",
  "composer.post": "Plaatsen",
  "composer.posting": "Plaatsen…",
  "create.title": "Kanaal maken",
  "create.name": "Kanaalnaam",
  "create.description": "Beschrijving (optioneel)",
  "create.visibility": "Wie het kan vinden",
  "create.discoverable": "Vindbaar",
  "create.discoverableText": "Staat bij Ontdekken voor iedereen op Parley.",
  "create.linkOnly": "Alleen via uitnodigingslink",
  "create.linkOnlyText": "Alleen mensen met de link kunnen het vinden.",
  "create.note": "Iedereen die dit kanaal volgt, kan de posts lezen. Posts zijn niet eind-tot-eind versleuteld zoals chats.",
  "create.submit": "Maken",
  "create.creating": "Bezig met maken…",
  "create.ready": "{name} is klaar",
  "post.menu": "Postopties",
  "post.edit": "Bewerken",
  "post.editTitle": "Post bewerken",
  "post.editNote": "Volgers zien dat de post is bewerkt.",
  "post.edited": "Post bijgewerkt",
  "post.editedAt": "Bewerkt · {time}",
  "post.deleteTitle": "Deze post verwijderen?",
  "post.deleteText": "De post wordt verwijderd voor iedereen die dit kanaal volgt, samen met de reacties.",
  "post.deleted": "Post verwijderd",
  "post.copied": "Gekopieerd",
  "post.views_one": "Gezien door {count} volger",
  "post.views_other": "Gezien door {count} volgers",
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
