// The rainbow round a card as it lands (the first hello in a chat, a bump's contact card): a soft glow just outside the card
// and a fine line on its edge, both turning together, lighting as the card lands and fading once it is there. The colours
// turn by turning a layer (rotate, which the compositor runs), never by drawing the gradient again on every frame, so it
// stays smooth on a busy phone. Placed inside the card's stage (globals.css, .rainbow-*); `kind` picks its size and timing.
export function RainbowEdge({ kind }: { kind: "hello" | "bump" }) {
  return (
    <>
      <span aria-hidden className={`rainbow-glow rainbow-${kind}`}>
        <span className="rainbow-clip">
          <span className="rainbow-spin" />
        </span>
      </span>
      <span aria-hidden className={`rainbow-ring rainbow-${kind}`}>
        <span className="rainbow-spin" />
      </span>
    </>
  );
}
