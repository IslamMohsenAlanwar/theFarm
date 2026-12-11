import { HttpClient, HttpContext } from '@angular/common/http';
import { EMPTY_ON_NOT_FOUND_MESSAGE } from 'src/app/Core/interceptor/http-requests.interceptor';
import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root',
})
export class TransactionsService {
  baseUrl = environment.baseUrl + 'AssetWarehouse';
  constructor(private http: HttpClient) {}
  getTransactionsByFarm(farmId: number,maxResultCount: number, skipCount: number) {
    return this.http.get(this.baseUrl + `/transactions/${farmId}?SkipCount=${skipCount}&MaxResultCount=${maxResultCount}`, {
      context: new HttpContext().set(EMPTY_ON_NOT_FOUND_MESSAGE, 'Asset warehouse not found.'),
    });
  }
  withdraw(body: any) {
    return this.http.post(this.baseUrl + `/withdraw`, body);
  }
  deposit(body: any) {
    return this.http.post(this.baseUrl + `/deposit`, body);
  }
}
