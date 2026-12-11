import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';

type EggProductionDetail = { eggQuality: number; cartonsCount: number };

@Injectable({
  providedIn: 'root'
})
export class EggProductionService {
  baseUrl = environment.baseUrl + 'EggProduction/';
  constructor(private http: HttpClient) {}

  setEggProudction(body: any) {
    return this.http.post(this.baseUrl, body);
  }
  getProductionForEdit(id: number) {
    return this.http.get<{
      farmId: number; cycleId: number; barnId: number; date: string; notes: string | null; cycleName: string; barnName: string;
      canEdit: boolean; details: EggProductionDetail[];
    }>(this.baseUrl + id);
  }

  updateProduction(id: number, body: {
    cycleId: number; date: string; details: EggProductionDetail[]; notes: string | null;
  }) {
    return this.http.put<void>(this.baseUrl + id, body);
  }
  getEggProudction(maxResultCount: number, skipCount: number) {
    return this.http.get(this.baseUrl + `warehouse?SkipCount=${skipCount}&MaxResultCount=${maxResultCount}`);
  }
  getEggProudctionByFarm(farmId:number,maxResultCount: number, skipCount: number,cycleId:number) {
    return this.http.get(this.baseUrl + `farm/${farmId}/eggs?SkipCount=${skipCount}&MaxResultCount=${maxResultCount}&CycleId=${cycleId?cycleId:''}`);
  }
  getSummaryEggProductionByCycle(farmId:number,maxResultCount: number, skipCount: number) {
    return this.http.get(this.baseUrl + `farm/${farmId}/eggs/summary-by-cycle?SkipCount=${skipCount}&MaxResultCount=${maxResultCount}`);
  }
  getEggStockByFarm(farmId:number,maxResultCount: number, skipCount: number) {
    return this.http.get(this.baseUrl + `farm/${farmId}/warehouse-eggs?SkipCount=${skipCount}&MaxResultCount=${maxResultCount}`);
  }

  addEggOpeningBalance(farmId: number, details: { eggQuality: number; cartonsCount: number }[]) {
    return this.http.post<void>(this.baseUrl + `farm/${farmId}/warehouse-eggs/opening-balance`, { details });
  }
}
