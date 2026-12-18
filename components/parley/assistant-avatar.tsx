// Parley AI's picture: the messenger bird on its paper plate (assistant-face.tsx), the same in the chat list and the chat.
import { AssistantFace } from "./assistant-face";

export function AssistantAvatar({ size }: { size: number }) {
  return <AssistantFace size={size} mood="idle" still />;
}
