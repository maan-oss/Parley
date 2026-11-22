import { redirect } from "next/navigation";

// The pages that described Parley from outside are gone: an old link to one opens Parley itself (sign in, or the chats).
export default function Gone() {
  redirect("/");
}
