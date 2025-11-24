import { Address } from "../address/address";

export interface Trip {
  id: string;
  status: string;
  client: string;
  passengerCount: number;
  origin: Address;
  destination: Address;
  shift?: string;
  startTime?: Date;
  endTime?: Date;
  distance?: number;
  price?: number;
}

export interface TripRequest {
  id?: string;
  status?: string;
  client: string;
  comfort?: string;
  shift?: string;
  passengerCount: number;
  origin: Address;
  destination: Address;
  distanceToDriver?: number;
}