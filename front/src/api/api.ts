import type { DecisionSnapshot, PlanningYear, SimulationInput, SimulationResult } from "../types/api";
import { buildLocalSimulation, buildLocalSnapshot, mapYearToPeriod } from "./fallback";
import { fetchDashboardSnapshot, postSimulation } from "./remote";

const useRemoteApi = import.meta.env.VITE_USE_REMOTE_API === "true";

export const fetchDecisionSnapshot = async (year: PlanningYear): Promise<DecisionSnapshot> => {
  if (!useRemoteApi) {
    return buildLocalSnapshot(year);
  }

  try {
    return await fetchDashboardSnapshot(year);
  } catch {
    return buildLocalSnapshot(year);
  }
};

export const simulateInfrastructurePlan = async (
  year: PlanningYear,
  input: SimulationInput,
): Promise<SimulationResult> => {
  if (!useRemoteApi) {
    return buildLocalSimulation(buildLocalSnapshot(year), input);
  }

  try {
    return await postSimulation(mapYearToPeriod(year), input);
  } catch {
    return buildLocalSimulation(buildLocalSnapshot(year), input);
  }
};
