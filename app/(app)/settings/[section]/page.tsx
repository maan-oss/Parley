import { SettingsSection } from "@/components/parley/settings";

export const instant = false;

// The section's column. On a phone and a tablet it is centred like the other screens. Beside the settings list
// (`split`) it starts at the pane's edge, so its heading lines up with the list's heading and not with the middle of the pane.
export default async function SettingsSectionPage({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  return (
    <div className="mx-auto flex min-h-0 w-full max-w-[760px] flex-1 flex-col split:mx-0">
      <SettingsSection section={section} />
    </div>
  );
}
