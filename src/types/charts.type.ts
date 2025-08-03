export type Chart = SingleSeriesChart | MultiSeriesChart;

export interface SingleSeriesChart {
  title: string;
  data: [number, number | null][];
}

export interface MultiSeriesChart {
  title: string;
  data: [number, [number | null, number | null, number | null]][];
}

export type DataPoint = { x: number; y: number | null };
