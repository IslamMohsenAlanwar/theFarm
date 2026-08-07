import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root',
})
export class WarehouseMovementsService {
  baseUrl = environment.baseUrl + 'WarehouseMovements';

  constructor(private http: HttpClient) {}

  getAll(maxResultCount: number, skipCount: number) {
    return this.http.get(
      this.baseUrl +
        `?SkipCount=${skipCount}&MaxResultCount=${maxResultCount}`
    );
  }

  createExternalIssue(body: any) {
  return this.http.post(
    this.baseUrl + '/external-issue',
    body
  );
}

createSupplierReturn(body: any) {
  return this.http.post(
    this.baseUrl + '/supplier-return',
    body
  );
}

createDamage(body: any) {
  return this.http.post(
    this.baseUrl + '/damage',
    body
  );
}

}