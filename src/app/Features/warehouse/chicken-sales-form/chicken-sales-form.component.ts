import { Component, DestroyRef } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormGroup, FormControl, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { LookupService } from 'src/app/Shared/Services/lookup.service';
import { ChickenSalesService } from '../chicken-sales.service';
import { catchError, distinctUntilChanged, EMPTY, finalize, Observable, switchMap } from 'rxjs';

@Component({
  selector: 'app-chicken-sales-form',
  templateUrl: './chicken-sales-form.component.html',
  styleUrl: './chicken-sales-form.component.scss'
})
export class ChickenSalesFormComponent {
  pages: any = [
    { name: 'قائمة مبيعات الفراخ', route: '/warehouse/chicken-sales' },
    { name: 'تسجيل بيانات مبيعات الفراخ' },
  ];
  form!: FormGroup;
  editMode: boolean = false;
  saleId = 0;
  loaded = false;
  saving = false;
  formError = '';
  originalDate = '';
  stock: { available: number; maximumSaleQuantity: number } | null = null;
  stockStatus: 'idle' | 'loading' | 'ready' | 'error' = 'idle';
  stockError = '';
  successMesg: string = '';
  showSuccessDialog: boolean = false;
  buyersOptions: { id: number; name: string }[] = [];
  cycleOptions: { id: number; name: string }[] = [];
  farmId: any;
  barnId: any;
  constructor(
    private router: Router,
    private lookupService: LookupService,
    private chickenSalesService: ChickenSalesService,
    private route: ActivatedRoute,
    private destroyRef: DestroyRef,
  ) {}   
  ngOnInit(): void {
    this.farmId = Number(localStorage.getItem('farmId'));
    this.saleId = Number(this.route.snapshot.paramMap.get('id'));
    this.editMode = this.saleId > 0;
    this.createForm();
    this.watchStock();
    this.getDropdown();
    if (this.editMode) {
      this.pages[1] = { name: 'تعديل آخر بيع فراخ' };
      this.loadSale();
    } else if (this.farmId) {
      this.loadCycles(this.farmId);
    }
  }

  createForm() {
    this.form = new FormGroup({
      id: new FormControl(),
      cycleId: new FormControl(null, Validators.required),
      traderId: new FormControl(null, Validators.required),
      quantity: new FormControl(null, [Validators.required, Validators.min(1), Validators.pattern(/^[0-9]+$/)]),
      paidAmount: new FormControl(null, [Validators.required, Validators.min(0)]),
      date: new FormControl(new Date(Date.now()), Validators.required),
      unitPrice: new FormControl(null, [Validators.required, Validators.min(0.01)]),
      notes: new FormControl(null),
    });
  }

  private watchStock() {
    this.form.controls['cycleId'].valueChanges.pipe(
      distinctUntilChanged(),
      switchMap((cycleId: number | null) => {
        this.stock = null;
        this.stockStatus = cycleId ? 'loading' : 'idle';
        if (!cycleId) return EMPTY;
        return this.chickenSalesService.getStock(cycleId, this.saleId).pipe(
          catchError(error => {
            this.stockStatus = 'error';
            this.stockError = error.error?.message || 'تعذر تحميل عدد الفراخ المتاح.';
            return EMPTY;
          }),
        );
      }),
      takeUntilDestroyed(this.destroyRef),
    ).subscribe(stock => {
      this.stock = stock;
      this.stockStatus = 'ready';
    });
  }

  private loadCycles(farmId: number, originalCycle?: { id: number; name: string }) {
    if (originalCycle) this.cycleOptions = [originalCycle];
    this.lookupService.getActiveCycles(farmId).subscribe((response: { id: number; cycleName: string }[]) => {
      this.cycleOptions = (response ?? []).map(cycle => ({ id: cycle.id, name: cycle.cycleName }));
      if (originalCycle && !this.cycleOptions.some(cycle => cycle.id === originalCycle.id)) {
        this.cycleOptions.unshift(originalCycle);
      }
    });
  }

  private loadSale() {
    this.chickenSalesService.getSaleForEdit(this.saleId).subscribe({
      next: sale => {
        this.originalDate = sale.date;
        this.loadCycles(sale.farmId, { id: sale.cycleId, name: sale.cycleName });
        this.form.patchValue({ ...sale, date: new Date(sale.date) });
        this.loaded = true;
      },
      error: error => { this.formError = error.error?.message || 'تعذر تحميل عملية بيع الفراخ.'; },
    });
  }
  getDropdown()
  {
    this.lookupService.getBuyers().subscribe((data:any)=>{
      this.buyersOptions=data?.map((item:any)=>{return {name:item.name,id:item.id}})
    })
  }
  save() {
    if (this.form.invalid || this.saving || (this.editMode && !this.loaded)) return;
    this.formError = '';
    this.saving = true;
    const body = this.form.value;
    if (this.editMode && this.form.controls['date'].pristine) body.date = this.originalDate;
    const request: Observable<unknown> = this.editMode
      ? this.chickenSalesService.updateSale(this.saleId, body)
      : this.chickenSalesService.setChickenSales(body);
    request.pipe(finalize(() => { this.saving = false; })).subscribe({
      next: () => {
        this.successMesg = this.editMode ? 'تم تعديل بيع الفراخ.' : 'تم تسجيل بيع الفراخ.';
        this.showSuccessDialog = true;
      },
      error: error => {
        this.formError = typeof error.error === 'string' && error.status === 400
          ? error.error
          : error.error?.message || 'تعذر حفظ بيع الفراخ.';
      },
    });
  }
  backToList() {
    this.router.navigate(['/warehouse/chicken-sales']);
  }
}
