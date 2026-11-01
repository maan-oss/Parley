"use client";

import { forwardRef } from "react";
import type { LucideIcon, LucideProps } from "lucide-react";

// The video call key's camera, in the same line as the app's other icons (lucide, round ends and joins): a landscape body
// (a little wider than tall, so it reads at a glance) with soft corners and a rounded lens, as a FaceTime camera is drawn, rather than lucide's squarer box and pointed wedge.
// It takes lucide's props, so IconButton and the rest can use it as they use any icon.
export const VideoGlyph = forwardRef<SVGSVGElement, LucideProps>(function VideoGlyph({ size = 24, strokeWidth = 1.85, color = "currentColor", className, ...rest }, ref) {
  return (
    <svg
      ref={ref}
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={className}
      {...rest}
    >
      <rect x="1.3" y="6.4" width="15.3" height="11.2" rx="3.3" />
      <path d="M16.6 10.4 20.9 8.1c.72-.4 1.6.12 1.6.94v5.92c0 .82-.88 1.34-1.6.94L16.6 13.6" />
    </svg>
  );
}) as LucideIcon;
