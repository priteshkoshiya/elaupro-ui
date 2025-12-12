export interface DashboardApiResponse {
  success: boolean;
  message?: string;
  data?: DashboardData;
}

export interface DashboardData {
  _id: string;
  title: string;
  description: string;
  category: string;
  roomId: string;
  from: string;
  to: string;
  refresh: number;
  panels: PanelData[];
  createdAt: string;
  updatedAt: string;
  nextY: number;
}

export interface PanelData {
  _id: string;
  title: string;
  type: string;
  widget?: string;
  objectId?: number;
  dataType?: string;
  roomName?: string;
  categoryName?: string;
  from: string;
  to: string;
  aggregationPeriod: string;
  aggregationFunction: string;
  unit?: string;
  min?: number;
  max?: number;
  decimals?: number;
  thresholds?: ThresholdConfig[];
  grid: {
    x: number;
    y: number;
    w: number;
    h: number;
  }
}

export interface ThresholdConfig {
  value: number;
  color: string;
}