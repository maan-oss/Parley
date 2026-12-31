import { CalendarScreen } from "@/components/parley/calendar";

export const instant = false;

// Every event, plan and booked call from every chat, a month at a time, or one chat's (/calendar?chat=…). Everything on it is
// read from what this browser has opened, so the page itself carries nothing of the account.
export default async function CalendarPage({ searchParams }: { searchParams: Promise<{ chat?: string | string[] }> }) {
  const { chat } = await searchParams;
  return <CalendarScreen only={typeof chat === "string" ? chat : undefined} />;
}
