import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';

export interface WorkerDeductionInput {
  type: number;
  date: string;
  month: number;
  year: number;
  amount: number;
  notes: string;
}

interface WorkerDeductionPage {
  workerName: string;
  totalCount: number;
  items: (WorkerDeductionInput & { id: number; applied: boolean })[];
}

@Injectable({
  providedIn: 'root',
})
export class WorkersService {
  baseUrl = environment.baseUrl + 'Workers';
  constructor(private http: HttpClient) {}
  getAllWorkers(maxResultCount: number, skipCount: number) {
    return this.http.get(
      this.baseUrl + `?SkipCount=${skipCount}&MaxResultCount=${maxResultCount}`
    );
  }
  createWorker(body: any) {
    return this.http.post(this.baseUrl, body);
  }
  updateWorker(body: any) {
    return this.http.put(this.baseUrl + `/${body.id}`, body);
  }
  getWorkerById(id: number) {
    return this.http.get(this.baseUrl + `/${id}`);
  }
  createVacation(body: any) {
    return this.http.post(this.baseUrl + `/vacation`, body);
  }
  getWorkerVacations(workerId: number) {
    return this.http.get(this.baseUrl + `/vacations/${workerId}`);
  }
  createAdvance(body: any) {
    return this.http.post(this.baseUrl + `/advance`, body);
  }
  getWorkerAdvances(workerId: number) {
    return this.http.get(this.baseUrl + `/advances/${workerId}`);
  }
  getRoles() {
    return this.http.get(this.baseUrl + `/roles`);
  }
  getBarnManagers() {
    return this.http.get(this.baseUrl + `/barn-managers`);
  }
  getBarnWorkers() {
    return this.http.get(this.baseUrl + `/barn-workers`);
  }
  createSalary(body: any) {
    return this.http.post<{ netSalary: number; totalDeductions: number }>(
      this.baseUrl + '/salary', body
    );
  }
  getDeductions(workerId: number, skipCount: number, maxResultCount: number) {
    return this.http.get<WorkerDeductionPage>(this.baseUrl + `/${workerId}/deductions`, {
      params: { skipCount, maxResultCount },
    });
  }
  createDeduction(workerId: number, body: WorkerDeductionInput) {
    return this.http.post<void>(this.baseUrl + `/${workerId}/deductions`, body);
  }
}
