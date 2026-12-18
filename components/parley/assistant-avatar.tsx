// Parley AI's picture: a spark on metal, the same in the chat list, the chat's header and its empty state.
import { Sparkles } from "lucide-react";

export function AssistantAvatar({ size }: { size: number }) {
  return (
    <span className="metal grid shrink-0 place-items-center rounded-full shadow-[0_10px_24px_-14px_rgb(0_0_0/0.6)]" style={{ width: size, height: size }} aria-hidden>
      <Sparkles size={Math.round(size * 0.42)} strokeWidth={1.7} />
    </span>
  );
}
