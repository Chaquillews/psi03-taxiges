export interface Address {
  street: string;
  door?: string;
  zipCode: string;
  locality: string;
}

export interface Coordinates {
  latitude: number;
  longitude: number;
}