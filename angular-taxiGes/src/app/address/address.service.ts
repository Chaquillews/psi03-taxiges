import { Injectable } from '@angular/core';
import Papa from 'papaparse';
import { Address, Coordinates } from './address';

@Injectable({
  providedIn: 'root'
})
export class AddressService {

  postalCodes: any[] = [];

  constructor() {
    this.loadPostalCodes();
  }

  private loadPostalCodes(): void {
    fetch('https://raw.githubusercontent.com/centraldedados/codigos_postais/master/data/codigos_postais.csv')
      .then(response => response.text())
      .then(csvText => {
        Papa.parse(csvText, {
          header: true,
          skipEmptyLines: true,
          complete: (result) => { this.postalCodes = result.data; }
        });
      });
  }

  private toTitleCase(input: string): string {
    return input
      .toLowerCase()
      .split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  }

  public lookupLocalityByZipCode(zipCode: string): string | null {
    const cleaned = zipCode.trim().replace(/\s/g, '').replace(/^(\d{4})(\d{3})$/, '$1-$2');

    if (!/^\d{4}-\d{3}$/.test(cleaned)) return null;

    const [num, ext] = cleaned.split('-');
    const match = this.postalCodes.find(
      entry => entry['num_cod_postal'] === num && entry['ext_cod_postal'] === ext
    );

    const locality = match?.['desig_postal'] ?? null;
    return locality ? this.toTitleCase(locality) : null;
  }

  public getCurrentLocation(): Promise<Coordinates> {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation)
        return reject(new Error("Geolocation is not supported by this browser."));

      navigator.geolocation.getCurrentPosition(
        position => {
          resolve({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude
          });
        },
        error => {
          switch (error.code) {
            case error.PERMISSION_DENIED:
              reject(new Error("Permission denied. Please allow location access."));
              break;
            case error.POSITION_UNAVAILABLE:
              reject(new Error("Location information is unavailable."));
              break;
            case error.TIMEOUT:
              reject(new Error("The request to get user location timed out."));
              break;
            default:
              reject(new Error("An unknown error occurred."));
              break;
          }
        }
      );
    });
  }

  public async coordsToAddress(coordinates: Coordinates): Promise<Address | null> {
    const { latitude: lat, longitude: lon } = coordinates;
    const url = `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json&addressdetails=1`;

    try {
      const response = await fetch(url, { headers: { 'User-Agent': 'FCUL-psi03-taxiGes/1.0 (fc51392@alunos.fc.ul.pt)' } });
      if (!response.ok)
        throw new Error(`HTTP error! status: ${response.status}`);

      const data = await response.json();
      const address = data.address;
      return {
        street: address.road || '',
        zipCode: address.postcode || '',
        locality: address.city || address.town || address.village || ''
      };
    } catch (error) {
      console.error('Error during reverse geocoding:', error);
      return null;
    }
  }

  public async addressToCoords(address: Address): Promise<Coordinates | null> {
    const addressString = `${address.street}, ${address.locality}, ${address.zipCode}`;
    const encodedAddress = encodeURIComponent(addressString);
    const url = `https://nominatim.openstreetmap.org/search?q=${encodedAddress}&format=json&addressdetails=1&limit=1`;

    try {
      const response = await fetch(url, { headers: { 'User-Agent': 'FCUL-psi03-taxiGes/1.0 (fc51392@alunos.fc.ul.pt)' } });
      if (!response.ok)
        throw new Error(`HTTP error! status: ${response.status}`);

      const results = await response.json();
      if (results.length === 0) {
        console.warn('No results found for the given address.');
        return null;
      }

      const result = results[0];
      return {
        latitude: parseFloat(result.lat),
        longitude: parseFloat(result.lon)
      };
    } catch (error) {
      console.error('Error during forward geocoding:', error);
      return null;
    }
  }

  public calculateDistance(coord1: Coordinates, coord2: Coordinates): number {
    const toRad = (value: number): number => (value * Math.PI) / 180;

    const R = 6371; // Radius of the Earth in km
    const dLat = toRad(coord2.latitude - coord1.latitude);
    const dLon = toRad(coord2.longitude - coord1.longitude);
    const lat1 = toRad(coord1.latitude);
    const lat2 = toRad(coord2.latitude);

    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.sin(dLon / 2) * Math.sin(dLon / 2) * Math.cos(lat1) * Math.cos(lat2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    const distance = R * c;
    return distance; // Distance in kilometers
  }

}
