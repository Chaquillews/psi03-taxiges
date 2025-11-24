import { Address } from "../address/address";
import { Driver } from "../driver/driver";
import { Taxi } from "../taxi/taxi";

export interface Person {
    id: string;
    nif: number;
    name: string;
    gender: 'feminino' | 'masculino';
}
export interface ReportDriver {
    _id: string;
    name: string;
    gender: string;
    nif: number;
    birthYear: number;
    license: number;
    address: Address;
    registeredDate?: Date;
}
export interface ReportTaxi {
    _id: string;
    plate: string;
    year: number;
    brand: string;
    model: string;
    comfort: string;
}
export interface DriverSummary {
    driver: ReportDriver;
    person: Person;
    totalHours: number;
    totalDistance: number;
}

export interface TaxiSummary {
    id: string;
    licensePlate: string;
    totalHours: number;
    totalDistance: number;
    taxi: ReportTaxi;
}

export interface TripDetail {
    startTime: string;
    endTime: string;
    durationHours: number;
    distance: number;
}
