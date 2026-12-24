"use client";

import { useMemo, type ReactNode } from "react";
import { qrShape } from "@/lib/qr-shape";

// A QR code drawn soft (lib/qr-shape.ts: joined rounded modules, round finder marks) in ink on a light plate, light in the
// dark theme too, since that's what every camera reads best. `center` (an avatar) sits in a clear space in the middle; the
// code's error correction restores the modules it covers. Shown by Share contact and Invite via link (info.tsx), the family
// code, two-step setup and the safety number. Your own code in Settings has its own screen (qr-screen.tsx).
export function QrPlate({ value, label, center }: { value: string; label: string; center?: ReactNode }) {
  const shape = useMemo(() => qrShape(value, { hole: !!center }), [value, center]);
  if (!shape) return null;
  const quiet = 2;
  const dim = shape.size + quiet * 2;
  return (
    <div className="relative">
      <svg viewBox={`${-quiet} ${-quiet} ${dim} ${dim}`} role="img" aria-label={label} className="block size-full" shapeRendering="geometricPrecision">
        <rect x={-quiet} y={-quiet} width={dim} height={dim} rx={2.6} fill="#ffffff" />
        <path d={shape.path} fill="#1f1d1a" />
      </svg>
      {shape.hole > 0 && (
        <div aria-hidden className="absolute inset-0 grid place-items-center">
          <div className="grid place-items-center rounded-full" style={{ width: `${((shape.hole - 1.4) / dim) * 100}%`, aspectRatio: "1" }}>
            {center}
          </div>
        </div>
      )}
    </div>
  );
}
