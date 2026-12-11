import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';

export interface PurchaseLine {
  itemId: number;
  quantity: number;
  pricePerKg: number;
}

interface PurchaseInput {
  warehouseId: number;
  traderId: number;
  date: string | Date;
  paidAmount: number;
  items: PurchaseLine[];
}

@Injectable({
  providedIn: 'root',
})
export class WarehouseService {
  baseUrl = environment.baseUrl + 'Warehouse/';

  constructor(private http: HttpClient) {}

  getAll() {
    return this.http.get(this.baseUrl);
  }

  getWarehouseItem(
    wharehousId: number,
    maxResultCount: number,
    skipCount: number,
    searchText = ''
  ) {
    return this.http.get<{ totalCount: number; items: { itemId: number; quantity: number }[] }>(
      this.baseUrl +
        `${wharehousId}/items?SkipCount=${skipCount}&MaxResultCount=${maxResultCount}&search=${searchText}`
    );
  }

  createTransaction(body: any) {
    return this.http.post(this.baseUrl + 'transaction', body);
  }

  getLatestPurchase(warehouseId: number) {
    return this.http.get<(PurchaseInput & { referenceId: number; date: string }) | null>(
      this.baseUrl + `transaction/latest/${warehouseId}`,
    );
  }

  updateLatestPurchase(referenceId: number, body: PurchaseInput) {
    return this.http.put<void>(
      this.baseUrl + `transaction/latest/${body.warehouseId}/${referenceId}`, body,
    );
  }

  createOpeningBalance(body: any) {
    return this.http.post(this.baseUrl + 'opening-balance', body);
  }

  createWarehouse(body: any) {
    return this.http.post(this.baseUrl, body);
  }

  updateWarehouse(body: any) {
    return this.http.put(this.baseUrl + `${body.id}`, body);
  }

  getWarehouse() {
    return this.http.get(this.baseUrl);
  }

  deleteWarehouse(id: number) {
    return this.http.delete(this.baseUrl + id);
  }
}
