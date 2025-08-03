import { useEffect, useRef } from "react";
import * as d3 from "d3";
import type { Chart, DataPoint } from "../types/charts.type";

type Props = {
  chartsData: Chart;
};

const COLORS = ["blue", "green", "red"];

function ChartsContainer({ chartsData }: Props) {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();

    const width = 1200;
    const height = 550;
    const margin = { top: 40, right: 0, bottom: 50, left: 0 };

    const timestamps = chartsData.data.map((d) => d[0]);
    const isMultiSeries = Array.isArray(chartsData.data[0][1]);

    const series = isMultiSeries
      ? (chartsData.data[0][1] as (number | null)[]).map((_, i) =>
          chartsData.data.map((d) => ({
            x: d[0],
            y: (d[1] as (number | null)[])[i],
          }))
        )
      : [
          chartsData.data.map((d) => ({
            x: d[0],
            y: d[1] as number | null,
          })),
        ];

    const xScale = d3
      .scaleLinear()
      .domain(d3.extent(timestamps) as [number, number])
      .range([margin.left, width - margin.right]);

    const yValues = series
      .flat()
      .map((d) => d.y)
      .filter((y) => y !== null) as number[];

    const yScale = d3
      .scaleLinear()
      .domain(d3.extent(yValues) as [number, number])
      .range([height - margin.bottom, margin.top]);

    const line = d3
      .line<{ x: number; y: number | null }>()
      .defined((d) => d.y !== null) //! Skips plotting the null points
      .x((d) => xScale(d.x))
      .y((d) => yScale(d.y!));

    svg.attr("viewBox", `0 0 ${width} ${height}`);

    svg
      .append("defs")
      .append("clipPath")
      .attr("id", "clip")
      .append("rect")
      .attr("x", margin.left)
      .attr("y", margin.top)
      .attr("width", width - margin.left - margin.right)
      .attr("height", height - margin.top - margin.bottom);

    const chartGroup = svg
      .append("g")
      .attr("class", "chart-content")
      .attr("clip-path", "url(#clip)");

    series.forEach((serie, i) => {
      chartGroup
        .append("path")
        .datum(serie)
        .attr("fill", "none")
        .attr("stroke", COLORS[i])
        .attr("stroke-width", 2)
        .attr("d", line);
    });

    const xAxisGroup = svg
      .append("g")
      .attr("class", "x-axis")
      .attr("transform", `translate(0,${height - margin.bottom})`)
      .call(d3.axisBottom(xScale).ticks(6));

    const yAxisGroup = svg
      .append("g")
      .attr("class", "y-axis")
      .attr("transform", `translate(${margin.left},0)`)
      .call(d3.axisLeft(yScale).ticks(6));

    const zoom = d3
      .zoom<SVGSVGElement, unknown>()
      .scaleExtent([1, 10])
      .translateExtent([
        [margin.left, margin.top],
        [width - margin.right, height - margin.bottom],
      ])
      .extent([
        [margin.left, margin.top],
        [width - margin.right, height - margin.bottom],
      ])
      .on("zoom", (event) => {
        const newXScale = event.transform.rescaleX(xScale);
        const newYScale = event.transform.rescaleY(yScale);

        const newLine = d3
          .line<{ x: number; y: number | null }>()
          .defined((d) => d.y !== null)
          .x((d) => newXScale(d.x))
          .y((d) => (d.y !== null ? newYScale(d.y) : NaN));

        chartGroup
          .selectAll<SVGPathElement, DataPoint[]>("path")
          .attr("d", (d) => newLine(d));
        xAxisGroup.call(d3.axisBottom(newXScale).ticks(6));
        yAxisGroup.call(d3.axisLeft(newYScale).ticks(6));
      });

    svg.call(zoom);
  }, [chartsData]);

  if (!Array.isArray(chartsData.data)) {
    console.warn("Invalid chart data");
    return;
  }

  return (
    <div className="chart-container">
      <h3 className="chart-title">{chartsData.title}</h3>
      <svg ref={svgRef} className="chart-view" />
    </div>
  );
}

export default ChartsContainer;
