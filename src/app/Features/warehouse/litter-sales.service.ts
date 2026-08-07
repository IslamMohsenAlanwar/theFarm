import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root',
})
export class LitterSalesService {
  baseUrl = environment.baseUrl + 'LitterSales';

  constructor(private http: HttpClient) {}

  createLitterSale(body: any) {
    return this.http.post(this.baseUrl, body);
  }

  getLitterSales(maxResultCount: number, skipCount: number) {
    return this.http.get(
      this.baseUrl +
        `?SkipCount=${skipCount}&MaxResultCount=${maxResultCount}`,
    );
  }
}