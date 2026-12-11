import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root',
})
export class CashBoxService {
  baseUrl = environment.baseUrl + 'CashBox';

  constructor(private http: HttpClient) {}

  getAll(maxResultCount: number, skipCount: number) {
    return this.http.get(
      this.baseUrl +
        `?SkipCount=${skipCount}&MaxResultCount=${maxResultCount}`
    );
  }

  getReport(
    from: any,
    to: any,
    category: number,
    type: number,
    maxResultCount: number,
    skipCount: number
  ) {
    return this.http.get(
      this.baseUrl +
        `/report?from=${from}` +
        `&to=${to}` +
        `&category=${category || category === 0 ? category : ''}` +
        `&type=${type || type === 0 ? type : ''}` +
        `&SkipCount=${skipCount}` +
        `&MaxResultCount=${maxResultCount}`
    );
  }

  createOutcomeCash(body: any) {
    return this.http.post(
      this.baseUrl + `/expense/other`,
      body
    );
  }

  addOpeningBalance(amount: number) {
    return this.http.post<void>(this.baseUrl + '/opening-balance', { amount });
  }

  createIncomeCash(body: any) {
    return this.http.post(
      this.baseUrl + `/income/other`,
      body
    );
  }

  deleteOtherTransaction(id: number) {
    return this.http.delete(
      this.baseUrl + `/other/${id}`
    );
  }
}
