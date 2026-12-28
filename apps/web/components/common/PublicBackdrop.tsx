"use client";

import { Backgrounds } from "@/components/common/Backgrounds";
import { Globe, type GlobeMarker } from "@/components/common/Globe";
import { RadarSweep } from "@/components/common/RadarSweep";

const GLOBE_MARKERS: GlobeMarker[] = [
  {
    lat: 23.8103,
    lng: 90.4125,
    label: "Shifaul Islam",
    avatar: "/images/shifaul-1.png",
  },
];

export default function PublicBackdrop() {
  return (
    <>
      <Backgrounds />

      <div
        aria-hidden
        className="pointer-events-none fixed inset-x-0 bottom-0 top-[var(--header-height)] -z-10 overflow-hidden"
      >
        <RadarSweep />
      </div>

      <div className="pointer-events-none fixed inset-x-0 bottom-0 top-[var(--header-height)] -z-10 overflow-hidden lg:z-20">
        <Globe
          markers={GLOBE_MARKERS}
          center={[23.8103, 135]}
          className="pointer-events-none right-4 opacity-20 lg:pointer-events-auto lg:opacity-50"
        />
      </div>
    </>
  );
}
