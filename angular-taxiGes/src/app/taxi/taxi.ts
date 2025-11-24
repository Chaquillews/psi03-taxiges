export interface Taxi {
    id: string;
    plate: string;
    year: number;
    brand: string;
    model: string;
    comfort: string;
    createdAt?: Date;
    updatedAt?: Date;
    usedInShift?: boolean;
    usedInTrip?: boolean;
}