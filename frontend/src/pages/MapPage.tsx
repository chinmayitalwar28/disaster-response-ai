import { useEffect, useState } from "react";
import { MapView } from "../components/map/MapView";
import { disasterApi, shelterApi, sosApi } from "../lib/api";
import type { BlockedRoad, Disaster, EvacuationRoute, Hospital, RescueTeam, SOSRequest, Shelter } from "../types";

export default function MapPage() {
  const [disasters, setDisasters] = useState<Disaster[]>([]);
  const [shelters, setShelters] = useState<Shelter[]>([]);
  const [hospitals, setHospitals] = useState<Hospital[]>([]);
  const [rescueTeams, setRescueTeams] = useState<RescueTeam[]>([]);
  const [blockedRoads, setBlockedRoads] = useState<BlockedRoad[]>([]);
  const [evacuationRoutes, setEvacuationRoutes] = useState<EvacuationRoute[]>([]);
  const [sosRequests, setSosRequests] = useState<SOSRequest[]>([]);

  useEffect(() => {
    disasterApi.list().then(setDisasters).catch(() => {});
    shelterApi.list().then(setShelters).catch(() => {});
    disasterApi.hospitals().then(setHospitals).catch(() => {});
    disasterApi.rescueTeams().then(setRescueTeams).catch(() => {});
    disasterApi.blockedRoads().then(setBlockedRoads).catch(() => {});
    disasterApi.evacuationRoutes().then(setEvacuationRoutes).catch(() => {});
    sosApi.list().then(setSosRequests).catch(() => {});
  }, []);

  return (
    <div className="mx-auto max-w-7xl space-y-4 px-4 py-8 sm:px-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Interactive Disaster Map</h1>
        <p className="mt-1 text-slate-500 dark:text-slate-400">
          Disasters, shelters, hospitals, rescue teams, blocked roads, and evacuation routes — toggle layers on the
          right.
        </p>
      </div>
      <MapView
        height="70vh"
        disasters={disasters}
        shelters={shelters}
        hospitals={hospitals}
        rescueTeams={rescueTeams}
        blockedRoads={blockedRoads}
        evacuationRoutes={evacuationRoutes}
        sosRequests={sosRequests}
      />
    </div>
  );
}
