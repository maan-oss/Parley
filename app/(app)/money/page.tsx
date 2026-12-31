import { MoneyScreen } from "@/components/parley/money";

export const instant = false;

// Who owes who (/money), with one person (/money?with=…), or a group's (/money?chat=…). Everything on it is worked out from what this
// browser has opened, so the page itself carries nothing of the account.
export default async function MoneyPage({ searchParams }: { searchParams: Promise<{ with?: string | string[]; chat?: string | string[] }> }) {
  const q = await searchParams;
  const one = (v?: string | string[]) => (typeof v === "string" ? v : undefined);
  return <MoneyScreen person={one(q.with)} only={one(q.chat)} />;
}
