import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { ListColumn } from 'src/app/Shared/Models/list-columns';
import { PageResult } from 'src/app/Shared/Models/page-result';
import { LitterSalesService } from '../litter-sales.service';

@Component({
  selector: 'app-litter-sales',
  templateUrl: './litter-sales.component.html',
  styleUrl: './litter-sales.component.scss',
})
export class LitterSalesComponent {
  columns: ListColumn[] = [];
  pageResult: PageResult = { items: [] };

  searchMode: boolean = false;
  maxResultCount: number = 7;
  skipCount: number = 0;
  searchReset: boolean = false;

  constructor(
    private litterSalesService: LitterSalesService,
    private router: Router,
  ) {}

  ngOnInit(): void {
    this.intializeListCoulmns();
    this.getPage();
  }

  intializeListCoulmns(): void {
    this.columns = [
      new ListColumn({
        field: '',
        hide: false,
        header: '#',
        width: 5,
        isIndex: true,
      }),
      new ListColumn({
        field: 'traderName',
        hide: false,
        header: 'المشتري',
      }),
      new ListColumn({
        field: 'cycleName',
        hide: false,
        header: 'الدورة',
      }),
      new ListColumn({
        field: 'quantity',
        hide: false,
        header: 'الكمية',
      }),
      new ListColumn({
        field: 'unitPrice',
        hide: false,
        header: 'سعر الوحدة',
      }),
      new ListColumn({
        field: 'totalPrice',
        hide: false,
        header: 'إجمالي السعر',
      }),
      new ListColumn({
        field: 'paidAmount',
        hide: false,
        header: 'القيمة المدفوعة',
      }),
      new ListColumn({
        field: 'remainingAmount',
        hide: false,
        header: 'القيمة المتبقية',
      }),
      new ListColumn({
        field: 'traderBalance',
        hide: false,
        header: 'رصيد المشتري',
      }),
      new ListColumn({
        field: 'date',
        hide: false,
        header: 'التاريخ',
        isDate: true,
      }),
    ];
  }

  getPage(): void {
    this.litterSalesService
      .getLitterSales(this.maxResultCount, this.skipCount, Number(localStorage.getItem('farmId')))
      .subscribe((response: any) => {
        this.pageResult.items = response.sales || [];
        this.pageResult.records = response.totalCount || 0;
      });
  }

  onPageChanged(event: any): void {
    this.maxResultCount = event.rows;
    this.skipCount = event.first;
    this.getPage();
  }

  resetSearch(): void {
    this.searchReset = true;
    this.searchMode = false;
    this.skipCount = 0;
    this.getPage();
  }

  addNew(): void {
    this.router.navigate(['/warehouse/litter-sales/add']);
  }

  edit(data: { item: { id: number; canEdit: boolean } }): void {
    if (data.item.canEdit) this.router.navigate(['/warehouse/litter-sales/edit', data.item.id]);
  }
}
