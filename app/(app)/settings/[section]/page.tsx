import { SettingsSection } from "@/components/parley/settings";
import { Column } from "@/components/parley/shell";

export const instant = false;

export default async function SettingsSectionPage({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  return (
    <Column>
      <SettingsSection section={section} />
    </Column>
  );
}
