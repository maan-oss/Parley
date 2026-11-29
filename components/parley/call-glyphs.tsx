"use client";

import { forwardRef } from "react";
import type { LucideIcon, LucideProps } from "lucide-react";

// The call keys' two glyphs, drawn as Snapchat's iPhone app draws its call and video keys: full, round shapes on a heavier
// line with round ends and joins, so they read at a glance in a header. Both take lucide's props, so IconButton and the rest
// use them as they use any icon, and the handset can be filled (the red key that ends a call).

// The video camera: a soft, almost square body and a lens like a rounded wedge, set close to it.
export const VideoGlyph = forwardRef<SVGSVGElement, LucideProps>(function VideoGlyph({ size = 24, strokeWidth = 2.1, color = "currentColor", className, ...rest }, ref) {
  return (
    <svg ref={ref} xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden className={className} {...rest}>
      <rect x="2" y="5.6" width="13.4" height="12.8" rx="4.2" />
      <path d="M15.4 10.1l4.3-2.6c.83-.5 1.9.1 1.9 1.07v6.86c0 .97-1.07 1.57-1.9 1.07l-4.3-2.6" />
    </svg>
  );
}) as LucideIcon;

// The handset: a plump receiver, its two ends round pads, the line between them a smooth curve.
export const PhoneGlyph = forwardRef<SVGSVGElement, LucideProps>(function PhoneGlyph({ size = 24, strokeWidth = 2.1, color = "currentColor", fill = "none", className, ...rest }, ref) {
  return (
    <svg ref={ref} xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden className={className} {...rest}>
      <path d="M6.2 2.9c.95-.33 2 .1 2.43.98l1.3 2.66c.4.82.2 1.8-.5 2.4l-1.18 1c-.37.32-.46.86-.2 1.27a12.6 12.6 0 0 0 4.66 4.66c.42.25.95.17 1.27-.2l1-1.18c.6-.7 1.58-.9 2.4-.5l2.66 1.3c.88.43 1.31 1.48.98 2.43l-.45 1.3a3.1 3.1 0 0 1-3.32 2.06C10.6 20.1 3.9 13.4 3.08 6.78A3.1 3.1 0 0 1 5.14 3.35z" />
    </svg>
  );
}) as LucideIcon;
