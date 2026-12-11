import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root',
})
export class EggSalesService {
  baseUrl = environment.baseUrl + 'EggSales/';
  constructor(private http: HttpClient) {}

  setEggSales(body: any) {
    return this.http.post(this.baseUrl, body);
  }
  getEggSales(maxResultCount: number, skipCount: number) {
    return this.http.get(this.baseUrl + `?SkipCount=${skipCount}&MaxResultCount=${maxResultCount}` );
  }
  getEggSalesForManager(maxResultCount: number, skipCount: number, farmId?: number) {
    return this.http.get(this.baseUrl + `lite?SkipCount=${skipCount}&MaxResultCount=${maxResultCount}` +
      (farmId ? `&farmId=${farmId}` : ''));
  }
  getSaleForEdit(id: number) {
    return this.http.get<{
      warehouseId: number; traderId: number; date: string; quantity: number;
      paidAmount: number; notes: string | null; eggQuality: number;
      warehouses: { id: number; name: string; farmName: string }[];
    }>(this.baseUrl + `${id}/edit`);
  }
  getStock(warehouseId: number, eggQuality: number, saleId?: number) {
    return this.http.get<{ available: number; maximumSaleQuantity: number }>(this.baseUrl + 'stock', {
      params: saleId ? { warehouseId, eggQuality, saleId } : { warehouseId, eggQuality },
    });
  }
  updateSale(id: number, body: {
    warehouseId: number; traderId: number; date: string | Date; quantity: number;
    paidAmount: number; notes: string | null; eggQuality: number;
  }) {
    return this.http.put<void>(this.baseUrl + id, body);
  }
  setEggPrice(body: any,id:any) {
    return this.http.put(this.baseUrl+`${id}/set-price`, body);
  }
}
