import { Driver } from "../driver/driver";
import { Taxi } from "../taxi/taxi";

export interface Shift {
    id?: string;
    driver: Driver;
    startTime: Date;
    endTime: Date;
    taxi: Taxi;
}