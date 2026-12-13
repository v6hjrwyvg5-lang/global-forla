import type { Metadata } from "next";
import { Suspense } from "react";
import { allPlants, toCard } from "@/lib/plants";
import { imageMap } from "@/lib/images";
import ExploreClient from "./ExploreClient";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "สำรวจพืชทั้งหมด" };

export default function ExplorePage() {
  const images = imageMap();
  const cards = allPlants().map((p) => toCard(p, images));
  return (
    <Suspense>
      <ExploreClient cards={cards} />
    </Suspense>
  );
}
