import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ChickenSalesService {
  baseUrl = environment.baseUrl + 'ChickenSales';
  constructor(private http: HttpClient) {}

  setChickenSales(body: any) {
    return this.http.post(this.baseUrl, body);
  }
  getChickenSales(maxResultCount: number, skipCount: number, farmId?: number) {
    return this.http.get(this.baseUrl + `?SkipCount=${skipCount}&MaxResultCount=${maxResultCount}` +
      (farmId ? `&farmId=${farmId}` : ''));
  }
  getSaleForEdit(id: number) {
    return this.http.get<{
      cycleId: number; farmId: number; cycleName: string; traderId: number; date: string;
      quantity: number; unitPrice: number; paidAmount: number; notes: string | null;
    }>(this.baseUrl + `/${id}/edit`);
  }
  updateSale(id: number, body: {
    cycleId: number; traderId: number; date: Date | string; quantity: number; unitPrice: number;
    paidAmount: number; notes: string | null;
  }) {
    return this.http.put<void>(this.baseUrl + `/${id}`, body);
  }
  getStock(cycleId: number, saleId?: number) {
    return this.http.get<{ available: number; maximumSaleQuantity: number }>(this.baseUrl + '/stock', {
      params: saleId ? { cycleId, saleId } : { cycleId },
    });
  }
}
