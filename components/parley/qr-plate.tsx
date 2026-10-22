"use client";

import { useMemo, type ReactNode } from "react";
import QRCode from "qrcode";

const FINDER = [
  [0, 0],
  [1, 0],
  [0, 1],
];

// A QR code drawn as rounded ink modules on a light plate, light in the dark theme too, since that's what every
// camera reads best. `center` (an avatar) sits in a clear square in the middle; the code's error correction (level
// Q) restores the modules it covers. A long address (version 7 and up, 45 modules or more) puts an alignment mark in
// the middle, so it keeps its centre clear of pictures. Shown by Share contact and Invite via link (info.tsx) and by
// Settings → QR code (qr-code.tsx).
export function QrPlate({ value, label, center }: { value: string; label: string; center?: ReactNode }) {
  const qr = useMemo(() => {
    try {
      const m = QRCode.create(value, { errorCorrectionLevel: "Q" }).modules;
      return { size: m.size, data: m.data };
    } catch {
      return null;
    }
  }, [value]);
  if (!qr) return null;
  const { size, data } = qr;
  const quiet = 3;
  const dim = size + quiet * 2;
  // An odd number of modules, about a fifth of the code, centred.
  const hole = center && size < 45 ? Math.max(5, Math.round(size * 0.22)) | 1 : 0;
  const h0 = Math.floor((size - hole) / 2);
  const h1 = h0 + hole;
  const inFinder = (x: number, y: number) =>
    FINDER.some(([fx, fy]) => {
      const ox = fx ? size - 7 : 0;
      const oy = fy ? size - 7 : 0;
      return x >= ox && x < ox + 7 && y >= oy && y < oy + 7;
    });
  const dots: string[] = [];
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (!data[y * size + x] || inFinder(x, y) || (hole && x >= h0 && x < h1 && y >= h0 && y < h1)) continue;
      const px = x + quiet + 0.06;
      const py = y + quiet + 0.06;
      dots.push(`M${px + 0.24},${py}h0.4a0.24,0.24 0 0 1 0.24,0.24v0.4a0.24,0.24 0 0 1 -0.24,0.24h-0.4a0.24,0.24 0 0 1 -0.24,-0.24v-0.4a0.24,0.24 0 0 1 0.24,-0.24z`);
    }
  }
  return (
    <div className="relative">
      <svg viewBox={`0 0 ${dim} ${dim}`} role="img" aria-label={label} className="block size-full" shapeRendering="geometricPrecision">
        <rect width={dim} height={dim} rx={2.6} fill="#fbf8f2" />
        <path d={dots.join("")} fill="#1f1d1a" />
        {FINDER.map(([fx, fy]) => {
          const ox = (fx ? size - 7 : 0) + quiet;
          const oy = (fy ? size - 7 : 0) + quiet;
          return (
            <g key={`${fx}${fy}`}>
              <rect x={ox + 0.5} y={oy + 0.5} width={6} height={6} rx={1.8} fill="none" stroke="#1f1d1a" strokeWidth={1} />
              <rect x={ox + 2} y={oy + 2} width={3} height={3} rx={0.95} fill="#1f1d1a" />
            </g>
          );
        })}
      </svg>
      {hole > 0 && (
        <div aria-hidden className="absolute inset-0 grid place-items-center">
          <div className="grid place-items-center rounded-full bg-[#fbf8f2] p-[3px]" style={{ width: `${((hole - 0.4) / dim) * 100}%`, aspectRatio: "1" }}>
            {center}
          </div>
        </div>
      )}
    </div>
  );
}
