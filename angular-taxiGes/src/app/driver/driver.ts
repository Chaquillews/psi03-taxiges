import { Address } from "../address/address";

export interface Driver {
  id: string;
  name: string;
  gender: string;
  nif: number;
  birthYear: number;
  license: number;
  address: Address;
  createdAt?: Date;
  updatedAt?: Date;
  requestedTaxi?: boolean;
}
