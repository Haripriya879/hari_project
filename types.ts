
export interface BoundingBox {
  ymin: number;
  xmin: number;
  ymax: number;
  xmax: number;
}

export interface ProductDetection {
  id: string;
  label: string;
  box: BoundingBox;
  shoppingUrl: string;
  confidence?: number;
}

export enum AppState {
  UPLOAD = 'UPLOAD',
  PLAYER = 'PLAYER'
}
