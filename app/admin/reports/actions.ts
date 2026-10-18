"use server";

import { revalidatePath } from "next/cache";
import { currentUserId, userRow } from "@/lib/server/accounts";
import { dismissReports, isOperator } from "@/lib/server/operators";

// Clears the reports on one chat once an operator has looked at them. Anyone who isn't an operator changes nothing.
export async function dismissReportsAction(formData: FormData): Promise<void> {
  const userId = await currentUserId();
  const me = userId ? await userRow(userId) : undefined;
  if (!me || !isOperator(me.handle)) return;
  const chatId = formData.get("chatId");
  // A direct chat's id is two ids joined (about 80 characters), so the limit is generous.
  if (typeof chatId !== "string" || chatId.length === 0 || chatId.length > 200) return;
  await dismissReports(chatId);
  revalidatePath("/admin/reports");
}
