export type PanelType = 
  | 'gauge'
  | 'stat'
  | 'timeseries'
  | 'barchart'
  | 'piechart'
  | 'table';

export interface PanelTypeInfo {
  type: PanelType;
  label: string;
  icon: any;
  defaultSize: {
    w: number;
    h: number;
  };
  compatibleAggregations: string[];
}

export interface LayoutItem {
  i: string;
  x: number;
  y: number;
  w: number;
  h: number;
  minW?: number;
  maxW?: number;
  minH?: number;
  maxH?: number;
  static?: boolean;
}
