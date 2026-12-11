import { Component } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { finalize } from 'rxjs';
import { ListColumn } from 'src/app/Shared/Models/list-columns';
import { PageResult } from 'src/app/Shared/Models/page-result';
import { EggProductionService } from '../egg-production.service';

@Component({
  selector: 'app-egg-stock',
  templateUrl: './egg-stock.component.html',
  styleUrl: './egg-stock.component.scss',
})
export class EggStockComponent {
  columns: ListColumn[] = [];
  pageResult: PageResult = { items: [] };
  searchMode: boolean = false;
  maxResultCount: number = 7;
  skipCount: number = 0;
  searchReset: boolean = false;
  farmId = 0;
  hasOpeningBalance = false;
  showOpeningBalance = false;
  savingOpeningBalance = false;
  openingBalanceError = '';
  openingBalanceSaved = false;
  readonly eggQualities = [
    { id: 1, name: 'سليم', field: 'normal' },
    { id: 2, name: 'كسر', field: 'broken' },
    { id: 3, name: 'دبل', field: 'double' },
    { id: 4, name: 'فرزة', field: 'farza' },
  ] as const;
  readonly openingBalanceForm = new FormGroup({
    normal: new FormControl<number | null>(null, Validators.min(0)),
    broken: new FormControl<number | null>(null, Validators.min(0)),
    double: new FormControl<number | null>(null, Validators.min(0)),
    farza: new FormControl<number | null>(null, Validators.min(0)),
  });
  constructor(
    private eggProductionService: EggProductionService,
  ) {}
  ngOnInit(): void {
    this.farmId =Number( localStorage.getItem('farmId'))
    this.intializeListCoulmns();
    this.getPage();
  }
  intializeListCoulmns() {
    this.columns = [
      new ListColumn({
        field: '',
        hide: false,
        header: '#',
        width: 5,
        isIndex: true,
      }),
  
      new ListColumn({
        field: 'warehouseName',
        hide: false,
        header: 'المخزن',
      }),
  
      new ListColumn({
        field: 'itemName',
        hide: false,
        header: 'النوع',
      }),
  
      new ListColumn({
        field: 'eggQuality',
        hide: false,
        header: 'جودة البيض',
      }),
  
      new ListColumn({
        field: 'quantity',
        hide: false,
        header: 'الكمية',
      }),
  
      new ListColumn({
        field: 'withdrawn',
        hide: false,
        header: 'المسحوب',
      }),
  
      new ListColumn({
        field: 'remainingQuantity',
        hide: false,
        header: 'المتبقي',
      }),
    ];
  }
  getPage() {
    this.eggProductionService
      .getEggStockByFarm(this.farmId,this.maxResultCount,this.skipCount)
      .subscribe((response: any) => {
        this.pageResult.items = response.warehouseEggs;
        this.pageResult.records=response.totalCount
        this.hasOpeningBalance = response.hasOpeningBalance === true;
      });
  }

  openOpeningBalance() {
    this.openingBalanceForm.reset();
    this.openingBalanceError = '';
    this.showOpeningBalance = true;
  }

  saveOpeningBalance() {
    if (this.savingOpeningBalance || !this.farmId) return;

    const quantities = this.openingBalanceForm.getRawValue();
    const details = this.eggQualities
      .map(({ id, field }) => ({ eggQuality: id, cartonsCount: quantities[field] ?? 0 }))
      .filter(detail => detail.cartonsCount > 0);

    if (this.openingBalanceForm.invalid || !details.length) {
      this.openingBalanceError = 'أدخل كمية موجبة لجودة واحدة على الأقل، وسيب باقي الخانات فاضية.';
      return;
    }

    this.openingBalanceError = '';
    this.savingOpeningBalance = true;
    this.eggProductionService.addEggOpeningBalance(this.farmId, details)
      .pipe(finalize(() => this.savingOpeningBalance = false))
      .subscribe({
        next: () => {
          this.hasOpeningBalance = true;
          this.showOpeningBalance = false;
          this.openingBalanceSaved = true;
          this.skipCount = 0;
          this.getPage();
        },
        error: error => {
          this.openingBalanceError = error.error?.message || 'تعذر تسجيل الرصيد الافتتاحي. حاول مرة تانية.';
          if (error.status === 409) this.getPage();
        },
      });
  }
  onPageChanged(event: any) {
    this.maxResultCount= event.rows;
    this.skipCount= event.first;
    this.getPage();
  }
  resetSearch() {
    this.searchReset = true;
    this.searchMode = false;
    this.skipCount= 0;
    this.getPage();
  }

}
