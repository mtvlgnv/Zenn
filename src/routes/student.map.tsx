import { createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense, useEffect, useState } from "react";
import { z } from "zod";
import { PageHeader } from "@/components/app-shell";
import { Card } from "@/components/ui/card";

const CampusMap = lazy(() => import("@/components/campus-map"));

const searchSchema = z.object({
  building: z.string().optional(),
});

function CampusMapPage() {
  const [mounted, setMounted] = useState(false);
  const { building } = Route.useSearch();
  useEffect(() => setMounted(true), []);

  if (!mounted) {
    return (
      <div>
        <PageHeader title="Campus Map" subtitle="Explore Dutch university campuses and find your way around." />
        <Card className="h-[70vh] animate-pulse bg-muted/30" />
      </div>
    );
  }

  return (
    <Suspense
      fallback={
        <div>
          <PageHeader title="Campus Map" subtitle="Explore Dutch university campuses and find your way around." />
          <Card className="h-[70vh] animate-pulse bg-muted/30" />
        </div>
      }
    >
      <CampusMap initialBuildingId={building} />
    </Suspense>
  );
}

export const Route = createFileRoute("/student/map")({
  validateSearch: searchSchema,
  component: CampusMapPage,
});
