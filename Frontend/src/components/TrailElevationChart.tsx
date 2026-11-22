import React from "react";
import type { HikingTrail } from "../types";

/** Shared by the mobile trail sheet and desktop dossier. */
export function TrailElevationChart({ trail }: { trail: HikingTrail }): React.JSX.Element {
  const points = trail.elevationProfile.map((point) => ({
    x: (point.distanceKm / trail.distanceKm) * 300,
    y: 65 - (point.elevationMeters / trail.peakElevationMeters) * 50,
    elevationMeters: point.elevationMeters,
    label: point.label,
  }));
  const path = `M 0 65 ${points.map(({ x, y }) => `L ${x} ${y}`).join(" ")}`;

  return (
    <svg viewBox="0 0 300 70" className="w-full h-full">
      <line x1="0" y1="15" x2="300" y2="15" stroke="rgba(255,255,255,0.06)" strokeDasharray="3,3" />
      <line x1="0" y1="40" x2="300" y2="40" stroke="rgba(255,255,255,0.06)" strokeDasharray="3,3" />
      <path d={`${path} L 300 65 Z`} fill="rgba(46,196,182, 0.25)" />
      <path d={path} fill="none" stroke="#2ec4b6" strokeWidth="2.5" />
      {points.map((point, i) => (
        <g key={i}>
          <circle cx={point.x} cy={point.y} r="3" fill="#ffffff" stroke="#073b4c" strokeWidth="1.5" />
          {point.label && (
            <text x={point.x} y={point.y - 6} fill="#7da3af" fontSize="7" textAnchor="middle" fontWeight="bold">
              {point.elevationMeters}m
            </text>
          )}
        </g>
      ))}
    </svg>
  );
}
