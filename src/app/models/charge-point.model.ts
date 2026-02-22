export interface ChargePoint {
  Territory: string;
  County: string;
  Address: string;
  'Nr. Chargers': number;
  'Max. Sim. CCS': number;
  'Max. Sim. CHAdeMo': number;
  'Max. Sim. Fast AC': number;
  'Max. Sim. AC Socket': number;
  'CCS kWs': number | null;
  'CHAdeMO kWs': number | null;
  'AC Fast kWs': number | null;
  'AC Socket kWs': number | null;
  Latitude: number;
  Longitude: number;
  'Open Hours': string;
  'Road / Route / Exit': string | null;
  'Latest Change': string | null;
}
