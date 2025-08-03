import { useState } from "react";
import data from "./data/data.json";
import ChartsContainer from "./components/ChartsContainer";
import type { Chart } from "./types/charts.type";

function App() {
  const [chartType, setChartType] = useState<"single" | "multi">("single");

  return (
    <div className="app">
      <div className="chart-selector">
        <button
          className={`selector-btn ${chartType === "single" ? "active" : ""}`}
          onClick={() => setChartType("single")}
        >
          Single Chart
        </button>
        <button
          className={`selector-btn ${chartType === "multi" ? "active" : ""}`}
          onClick={() => setChartType("multi")}
        >
          Multi Chart
        </button>
      </div>
      <ChartsContainer
        chartsData={
          chartType === "single" ? (data[0] as Chart) : (data[1] as Chart)
        }
      />
    </div>
  );
}

export default App;
