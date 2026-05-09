import "leaflet/dist/leaflet.css";
import { useEffect, useMemo, useRef, useState } from "react";
import L from "leaflet";
import { MapContainer, TileLayer, Marker, Tooltip, useMap } from "react-leaflet";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Search, X } from "lucide-react";
import { cn } from "@/lib/utils";

type BuildingType = "main" | "library" | "lecture" | "department" | "student" | "sports";

type Building = {
  id: string;
  name: string;
  coords: [number, number];
  type: BuildingType;
  floors: number;
};

type University = {
  id: string;
  name: string;
  center: [number, number];
  zoom: number;
  buildings: Building[];
};

const TYPE_COLOR: Record<BuildingType, string> = {
  main: "#2563eb",
  library: "#14b8a6",
  lecture: "#a855f7",
  department: "#22c55e",
  student: "#f97316",
  sports: "#ef4444",
};

const TYPE_LABEL: Record<BuildingType, string> = {
  main: "Main",
  library: "Library",
  lecture: "Lecture",
  department: "Department",
  student: "Student",
  sports: "Sports",
};

const UNIVERSITIES: University[] = [
  {
    id: "tue",
    name: "TU/e (Eindhoven University of Technology)",
    center: [51.4481, 5.491],
    zoom: 17,
    buildings: [
      { id: "tue-atlas", name: "Atlas (Main Building)", coords: [51.4486, 5.4901], type: "main", floors: 14 },
      { id: "tue-metaforum", name: "MetaForum (Library)", coords: [51.4477, 5.4923], type: "library", floors: 5 },
      { id: "tue-aud", name: "Auditorium", coords: [51.4467, 5.4889], type: "lecture", floors: 2 },
      { id: "tue-vertigo", name: "Vertigo (Built Environment)", coords: [51.4486, 5.4886], type: "department", floors: 9 },
      { id: "tue-flux", name: "Flux (Electrical Engineering)", coords: [51.4496, 5.4915], type: "department", floors: 6 },
      { id: "tue-helix", name: "Helix (Chemistry)", coords: [51.4494, 5.4933], type: "department", floors: 5 },
      { id: "tue-gemini", name: "Gemini (Mechanical Engineering)", coords: [51.4475, 5.4894], type: "department", floors: 4 },
      { id: "tue-luna", name: "Luna (Student Plaza)", coords: [51.4471, 5.4912], type: "student", floors: 3 },
      { id: "tue-neuron", name: "Neuron", coords: [51.4499, 5.4921], type: "department", floors: 4 },
      { id: "tue-cascade", name: "Cascade", coords: [51.4502, 5.4905], type: "department", floors: 3 },
    ],
  },
  {
    id: "tudelft",
    name: "TU Delft",
    center: [52.0022, 4.3736],
    zoom: 16,
    buildings: [
      { id: "td-aula", name: "Aula Conference Centre", coords: [52.0024, 4.3724], type: "lecture", floors: 3 },
      { id: "td-lib", name: "TU Delft Library", coords: [52.0019, 4.3736], type: "library", floors: 4 },
      { id: "td-eemcs", name: "EEMCS (Electrical Eng/Math/CS)", coords: [51.9994, 4.3733], type: "department", floors: 23 },
      { id: "td-civil", name: "Civil Engineering", coords: [52.0036, 4.3712], type: "department", floors: 6 },
      { id: "td-id", name: "Industrial Design", coords: [52.0008, 4.3716], type: "department", floors: 5 },
      { id: "td-3me", name: "3mE (Mechanical Eng)", coords: [51.9988, 4.3777], type: "department", floors: 5 },
      { id: "td-x", name: "X (Sports & Culture)", coords: [52.0006, 4.3759], type: "sports", floors: 3 },
    ],
  },
  {
    id: "uva",
    name: "University of Amsterdam",
    center: [52.364, 4.9088],
    zoom: 17,
    buildings: [
      { id: "uva-a", name: "Building A", coords: [52.3646, 4.9085], type: "main", floors: 7 },
      { id: "uva-bc", name: "Building B/C (Library)", coords: [52.364, 4.9094], type: "library", floors: 6 },
      { id: "uva-jk", name: "Building J/K", coords: [52.3634, 4.9081], type: "department", floors: 5 },
      { id: "uva-m", name: "Building M", coords: [52.365, 4.9094], type: "department", floors: 4 },
      { id: "uva-crea", name: "CREA (Student Centre)", coords: [52.3637, 4.9097], type: "student", floors: 3 },
    ],
  },
  {
    id: "uu",
    name: "Utrecht University",
    center: [52.0858, 5.1747],
    zoom: 16,
    buildings: [
      { id: "uu-lib", name: "University Library Uithof", coords: [52.0858, 5.1772], type: "library", floors: 6 },
      { id: "uu-edu", name: "Educatorium", coords: [52.0863, 5.1759], type: "lecture", floors: 4 },
      { id: "uu-min", name: "Minnaert Building (Physics)", coords: [52.0866, 5.1684], type: "department", floors: 5 },
      { id: "uu-bb", name: "Buys Ballot Building", coords: [52.0875, 5.1674], type: "department", floors: 6 },
      { id: "uu-oly", name: "Olympos (Sports)", coords: [52.0843, 5.1788], type: "sports", floors: 2 },
    ],
  },
  {
    id: "eur",
    name: "Erasmus University Rotterdam",
    center: [51.9176, 4.5274],
    zoom: 17,
    buildings: [
      { id: "eur-eb", name: "Erasmus Building", coords: [51.918, 4.5272], type: "main", floors: 22 },
      { id: "eur-lib", name: "University Library", coords: [51.9176, 4.529], type: "library", floors: 5 },
      { id: "eur-polak", name: "Polak Building", coords: [51.917, 4.5269], type: "lecture", floors: 6 },
      { id: "eur-theil", name: "Theil Building", coords: [51.9183, 4.5283], type: "department", floors: 4 },
      { id: "eur-sanders", name: "Sanders Building", coords: [51.9179, 4.526], type: "department", floors: 5 },
      { id: "eur-sport", name: "Erasmus Sport", coords: [51.9192, 4.5304], type: "sports", floors: 2 },
    ],
  },
];

// Stable hash for deterministic random
function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) / 0xffffffff;
}

const ROOM_SUFFIXES = ["Lecture Hall", "Seminar", "Lab", "Available", "Workshop", "Study Room", "Office", "Meeting Room"];

function roomsForFloor(building: Building, floor: number) {
  const count = 4 + Math.floor(hash(building.id + ":" + floor) * 5); // 4–8
  return Array.from({ length: count }, (_, i) => {
    const num = `${floor}${String(i + 1).padStart(2, "0")}`;
    const suffix = ROOM_SUFFIXES[Math.floor(hash(building.id + ":" + floor + ":" + i) * ROOM_SUFFIXES.length)];
    const free = hash(building.id + ":r:" + floor + ":" + i) > 0.55;
    return {
      id: num,
      name: `Room ${num} — ${suffix}`,
      status: free ? ("available" as const) : ("occupied" as const),
    };
  });
}

function buildIcon(color: string, opts: { matched: boolean; dimmed: boolean }) {
  const pulse = opts.matched
    ? `<span style="position:absolute;inset:-6px;border-radius:9999px;background:${color};opacity:.35;animation:campster-pulse 1.4s ease-out infinite;"></span>`
    : "";
  return L.divIcon({
    className: "campster-marker",
    iconSize: [28, 28],
    iconAnchor: [14, 14],
    html: `<div style="position:relative;width:28px;height:28px;opacity:${opts.dimmed ? 0.3 : 1};transition:opacity .2s;">
      ${pulse}
      <div style="width:28px;height:28px;border-radius:9999px;background:${color};border:3px solid #fff;box-shadow:0 4px 10px rgba(15,23,42,.25);"></div>
    </div>`,
  });
}

function MapController({
  center,
  zoom,
  flyTo,
}: {
  center: [number, number];
  zoom: number;
  flyTo: [number, number] | null;
}) {
  const map = useMap();
  const last = useRef<string>("");
  useEffect(() => {
    const key = `${center[0]},${center[1]},${zoom}`;
    if (last.current !== key) {
      last.current = key;
      map.flyTo(center, zoom, { animate: true, duration: 0.8 });
    }
  }, [center, zoom, map]);
  useEffect(() => {
    if (flyTo) map.flyTo(flyTo, Math.max(map.getZoom(), 18), { animate: true, duration: 0.8 });
  }, [flyTo, map]);
  return null;
}

function FloorPlan({ building, onClose }: { building: Building; onClose: () => void }) {
  const floors = Array.from({ length: building.floors }, (_, i) => i + 1).slice(0, 6);
  return (
    <div className="flex h-full flex-col">
      <div className="mb-3 flex items-start justify-between gap-2">
        <div>
          <h3 className="text-base font-semibold text-foreground">{building.name}</h3>
          <p className="text-xs text-muted-foreground">
            {TYPE_LABEL[building.type]} · {building.floors} floors
          </p>
        </div>
        <Button variant="ghost" size="icon" onClick={onClose} aria-label="Close panel">
          <X className="h-4 w-4" />
        </Button>
      </div>
      <div className="mb-3 flex items-center gap-3 text-[10px] text-muted-foreground">
        <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-emerald-500" />Free</span>
        <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-muted-foreground/40" />Busy</span>
      </div>
      <Tabs defaultValue={String(floors[0])} key={building.id} className="flex-1">
        <TabsList className="flex w-full flex-wrap">
          {floors.map((f) => (
            <TabsTrigger key={f} value={String(f)} className="flex-1 min-w-0">
              Floor {f}
            </TabsTrigger>
          ))}
        </TabsList>
        {floors.map((f) => (
          <TabsContent key={f} value={String(f)} className="mt-4">
            <div className="grid grid-cols-2 gap-2">
              {roomsForFloor(building, f).map((room) => (
                <div
                  key={room.id}
                  className={cn(
                    "rounded-lg border p-3 text-xs transition-colors",
                    room.status === "available"
                      ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                      : "border-border bg-muted/60 text-muted-foreground",
                  )}
                >
                  <div className="font-medium leading-tight">{room.name}</div>
                  <Badge
                    variant="outline"
                    className={cn(
                      "mt-2 text-[10px]",
                      room.status === "available"
                        ? "border-emerald-300 bg-emerald-100 text-emerald-800"
                        : "border-border bg-background",
                    )}
                  >
                    {room.status === "available" ? "Available" : "Occupied"}
                  </Badge>
                </div>
              ))}
            </div>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}

function Legend() {
  return (
    <div className="absolute bottom-3 left-3 z-[400] rounded-lg border border-border bg-background/95 p-3 shadow-md backdrop-blur">
      <p className="mb-2 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">Buildings</p>
      <ul className="space-y-1">
        {(Object.keys(TYPE_COLOR) as BuildingType[]).map((t) => (
          <li key={t} className="flex items-center gap-2 text-xs">
            <span className="h-3 w-3 rounded-full border-2 border-white shadow" style={{ background: TYPE_COLOR[t] }} />
            <span className="text-foreground">{TYPE_LABEL[t]}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function CampusMap({ initialBuildingId }: { initialBuildingId?: string } = {}) {
  const initialUni = useMemo(() => {
    if (!initialBuildingId) return "tue";
    const u = UNIVERSITIES.find((u) => u.buildings.some((b) => b.id === initialBuildingId));
    return u?.id ?? "tue";
  }, [initialBuildingId]);

  const [universityId, setUniversityId] = useState<string>(initialUni);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Building | null>(null);
  const [flyTarget, setFlyTarget] = useState<[number, number] | null>(null);
  const [isMobile, setIsMobile] = useState(false);

  const university = useMemo(() => UNIVERSITIES.find((u) => u.id === universityId)!, [universityId]);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // Reset on uni change
  useEffect(() => {
    setSelected(null);
    setSearch("");
    setFlyTarget(null);
  }, [universityId]);

  // Open the requested building once on mount.
  useEffect(() => {
    if (!initialBuildingId) return;
    const b = university.buildings.find((b) => b.id === initialBuildingId);
    if (b) {
      setSelected(b);
      setFlyTarget(b.coords);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialBuildingId, university.id]);


  const q = search.trim().toLowerCase();
  const matches = (b: Building) => q.length > 0 && b.name.toLowerCase().includes(q);

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-semibold tracking-tight text-foreground">Campus Map</h1>
        <p className="mt-1 text-sm text-muted-foreground">Explore Dutch university campuses and find your way around.</p>
      </div>

      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <Select value={universityId} onValueChange={setUniversityId}>
          <SelectTrigger className="sm:w-80">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {UNIVERSITIES.map((u) => (
              <SelectItem key={u.id} value={u.id}>
                {u.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search buildings…"
            className="pl-9"
          />
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_360px]">
        <Card className="overflow-hidden">
          <div className="relative h-[70vh] w-full">
            <MapContainer
              center={university.center}
              zoom={university.zoom}
              scrollWheelZoom
              style={{ height: "100%", width: "100%" }}
              className="z-0"
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <MapController center={university.center} zoom={university.zoom} flyTo={flyTarget} />
              {university.buildings.map((b) => {
                const isMatch = matches(b);
                const dimmed = q.length > 0 && !isMatch;
                return (
                  <Marker
                    key={b.id}
                    position={b.coords}
                    icon={buildIcon(TYPE_COLOR[b.type], { matched: isMatch, dimmed })}
                    eventHandlers={{
                      click: () => {
                        setSelected(b);
                        setFlyTarget(b.coords);
                      },
                    }}
                  >
                    <Tooltip direction="top" offset={[0, -12]}>
                      {b.name}
                    </Tooltip>
                  </Marker>
                );
              })}
            </MapContainer>
            <Legend />
          </div>
        </Card>

        {!isMobile && (
          <Card className="h-[70vh]">
            <CardContent className="flex h-full flex-col p-4">
              {selected ? (
                <FloorPlan building={selected} onClose={() => setSelected(null)} />
              ) : (
                <div className="m-auto max-w-[220px] text-center text-sm text-muted-foreground">
                  Click a building marker on the map to see its floor plan.
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>

      {isMobile && (
        <Sheet open={!!selected} onOpenChange={(o) => !o && setSelected(null)}>
          <SheetContent side="bottom" className="h-[80vh] overflow-y-auto">
            <SheetHeader>
              <SheetTitle className="sr-only">{selected?.name ?? "Building"}</SheetTitle>
            </SheetHeader>
            {selected && <FloorPlan building={selected} onClose={() => setSelected(null)} />}
          </SheetContent>
        </Sheet>
      )}

      <style>{`
        @keyframes campster-pulse {
          0% { transform: scale(0.9); opacity: .55; }
          100% { transform: scale(1.8); opacity: 0; }
        }
        .leaflet-container { font-family: inherit; }
      `}</style>
    </div>
  );
}

export default CampusMap;
