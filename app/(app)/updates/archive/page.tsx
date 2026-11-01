import { StatusArchiveScreen } from "@/components/parley/status-archive";
import { Column } from "@/components/parley/shell";

// The status archive: this person's own updates kept on this device after they have gone from their status. Everything on it
// is read from the browser's own store, so the page itself carries nothing of the account.
export default function StatusArchivePage() {
  return (
    <Column>
      <StatusArchiveScreen />
    </Column>
  );
}
