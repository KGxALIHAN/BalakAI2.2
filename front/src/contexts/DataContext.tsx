import { createContext, useContext, useEffect, useState } from "react";
import { fetchDecisionSnapshot, simulateInfrastructurePlan } from "../api/api";
import type { DecisionSnapshot, PlanningYear, SimulationInput, SimulationResult } from "../types/api";

interface DataContextType {
  year: PlanningYear;
  setYear: (year: PlanningYear) => void;
  data: DecisionSnapshot | null;
  baselineData: DecisionSnapshot | null;
  futureData: DecisionSnapshot | null;
  simulation: SimulationResult | null;
  isLoading: boolean;
  isSimulating: boolean;
  runSimulation: (input: SimulationInput) => Promise<void>;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export const DataProvider = ({ children }: { children: React.ReactNode }) => {
  const [year, setYear] = useState<PlanningYear>("2025");
  const [data, setData] = useState<DecisionSnapshot | null>(null);
  const [baselineData, setBaselineData] = useState<DecisionSnapshot | null>(null);
  const [futureData, setFutureData] = useState<DecisionSnapshot | null>(null);
  const [simulation, setSimulation] = useState<SimulationResult | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSimulating, setIsSimulating] = useState(false);

  useEffect(() => {
    const load = async () => {
      setIsLoading(true);

      try {
        const [selectedSnapshot, baselineSnapshot, futureSnapshot] = await Promise.all([
          fetchDecisionSnapshot(year),
          fetchDecisionSnapshot("2025"),
          fetchDecisionSnapshot("2030"),
        ]);

        setData(selectedSnapshot);
        setBaselineData(baselineSnapshot);
        setFutureData(futureSnapshot);
        setSimulation(null);
      } finally {
        setIsLoading(false);
      }
    };

    void load();
  }, [year]);

  const runSimulation = async (input: SimulationInput) => {
    setIsSimulating(true);

    try {
      const [result] = await Promise.all([
        simulateInfrastructurePlan(year, input),
        new Promise((resolve) => setTimeout(resolve, 450)),
      ]);

      setSimulation(result);
    } finally {
      setIsSimulating(false);
    }
  };

  return (
    <DataContext.Provider
      value={{
        year,
        setYear,
        data,
        baselineData,
        futureData,
        simulation,
        isLoading,
        isSimulating,
        runSimulation,
      }}
    >
      {children}
    </DataContext.Provider>
  );
};

export const useDataContext = () => {
  const context = useContext(DataContext);

  if (!context) {
    throw new Error("useDataContext must be used within a DataProvider");
  }

  return context;
};
