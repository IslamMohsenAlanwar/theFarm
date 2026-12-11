import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root',
})
export class FeedMixService {
  baseUrl = environment.baseUrl + 'FeedMix';

  constructor(public http: HttpClient) {}

  create(body: any) {
    return this.http.post(this.baseUrl, body);
  }
  getAll(maxResultCount: number, skipCount: number, farmId?: number) {
    return this.http.get(
      this.baseUrl + `?SkipCount=${skipCount}&MaxResultCount=${maxResultCount}` +
        (farmId ? `&farmId=${farmId}` : ''),
    );
  }
  getForEdit(id: number) {
    return this.http.get<{
      feedTypeId: number; feedTypeName: string; warehouse: { id: number; name: string };
      items: { itemId: number; itemName: string; quantity: number }[];
    }>(this.baseUrl + `/${id}/edit`);
  }

  update(id: number, body: { feedTypeId: number; warehouseId: number; items: { itemId: number; quantity: number }[] }) {
    return this.http.put<void>(this.baseUrl + `/${id}`, body);
  }
}
