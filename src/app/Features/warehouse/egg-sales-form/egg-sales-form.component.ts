import { Component, DestroyRef } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { EggSalesService } from '../egg-sales.service';
import { FormGroup, FormControl, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { LookupService } from 'src/app/Shared/Services/lookup.service';
import { AuthService } from '../../auth/auth.service';
import { UserTypeEnum } from 'src/app/Shared/Enums/usert-type.enum';
import { catchError, distinctUntilChanged, EMPTY, finalize, map, Observable, switchMap } from 'rxjs';


@Component({
  selector: 'app-egg-sales-form',
  templateUrl: './egg-sales-form.component.html',
  styleUrl: './egg-sales-form.component.scss'
})
export class EggSalesFormComponent {
  pages: any = [
    { name: 'قائمة مبيعات البيض', route: '/warehouse/egg-sales' },
    { name: 'تسجيل بيانات مبيعات البيض' },
  ];
  form!: FormGroup;
  editMode: boolean = false;
  saleId = 0;
  loaded = false;
  saving = false;
  formError = '';
  originalDate = '';
  stockStatus: 'idle' | 'loading' | 'ready' | 'error' = 'idle';
  stock: { available: number; maximumSaleQuantity: number } | null = null;
  successMesg: string = '';
  showSuccessDialog: boolean = false;
  buyersOptions: { id: number; name: string }[] = [];
  warehouseOptions: { id: number; name: string }[] = [];
  farmId: any;
  barnId: any;
  eggQualityOptions = [
    { id: 1, name: 'سليم' },
    { id: 2, name: 'كسر' },
    { id: 3, name: 'دبل' },
    { id: 4, name: 'فرزة' },
  ];
  constructor(
    private router: Router,
    private lookupService: LookupService,
    private eggSalesService: EggSalesService,
    private route: ActivatedRoute,
    private authService: AuthService,
    private destroyRef: DestroyRef,
  ) {}
  ngOnInit(): void {
    this.farmId = Number(localStorage.getItem('farmId'));
    this.createForm();
    this.saleId = Number(this.route.snapshot.paramMap.get('id'));
    this.editMode = this.saleId > 0;
    if (this.editMode && Number(this.authService.getDecodedRole()) !== UserTypeEnum.Employee) {
      this.formError = 'التعديل متاح من شاشة الموظف.';
      return;
    }
    this.watchStock();
    this.getDropdown();
    if (this.editMode) {
      this.pages[1] = { name: 'تعديل آخر بيع بيض' };
      this.loadSale();
    }
  }

  private watchStock(): void {
    this.form.valueChanges.pipe(
      map(({ warehouseId, eggQuality }) => ({ warehouseId, eggQuality })),
      distinctUntilChanged((previous, current) =>
        previous.warehouseId === current.warehouseId && previous.eggQuality === current.eggQuality),
      switchMap(({ warehouseId, eggQuality }) => {
        this.stock = null;
        if (!warehouseId || !eggQuality) {
          this.stockStatus = 'idle';
          return EMPTY;
        }
        this.stockStatus = 'loading';
        return this.eggSalesService.getStock(warehouseId, eggQuality, this.saleId).pipe(
          catchError(() => {
            this.stockStatus = 'error';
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

  createForm() {
    this.form = new FormGroup({
      id: new FormControl(),
      traderId: new FormControl(null, Validators.required),
      quantity: new FormControl(null, [Validators.required, Validators.min(0.000001)]),
      warehouseId: new FormControl(null, Validators.required),
      eggQuality: new FormControl(null, Validators.required),
      date: new FormControl(new Date(Date.now()), Validators.required),
      paidAmount: new FormControl(null, [Validators.required, Validators.min(0)]),
      notes: new FormControl(null),
    });
  }
  getDropdown()
  {
    this.lookupService.getBuyers().subscribe((data:any)=>{
      this.buyersOptions=data?.map((item:any)=>{return {name:item.name,id:item.id}})
    })
    if (!this.editMode) {
      this.lookupService.getWarehouseByFarmId(this.farmId).subscribe((res: any) => {
        this.warehouseOptions = res ? [res] : [];
      });
    }
  
  }
  private loadSale() {
    this.eggSalesService.getSaleForEdit(this.saleId).subscribe({
      next: sale => {
        this.originalDate = sale.date;
        this.warehouseOptions = sale.warehouses.map(w => ({
          id: w.id, name: w.farmName ? `${w.name} - ${w.farmName}` : w.name,
        }));
        this.form.patchValue({ ...sale, date: new Date(sale.date) });
        this.loaded = true;
      },
      error: error => { this.formError = error.error?.message || 'تعذر تحميل بيانات البيع.'; },
    });
  }
  save() {
    if (this.form.invalid || this.saving || (this.editMode && !this.loaded)) return;
    this.saving = true;
    this.formError = '';
    const body = this.form.value;
    if (this.editMode && this.form.controls['date'].pristine) body.date = this.originalDate;
    const request: Observable<unknown> = this.editMode
      ? this.eggSalesService.updateSale(this.saleId, body)
      : this.eggSalesService.setEggSales(body);
    request.pipe(finalize(() => { this.saving = false; })).subscribe({
      next: () => {
        this.successMesg = this.editMode ? 'تم تعديل بيع البيض.' : 'تم تسجيل بيع البيض.';
        this.showSuccessDialog = true;
      },
      error: error => {
        this.formError = typeof error.error === 'string' ? error.error : error.error?.message || 'تعذر حفظ عملية البيع.';
      },
    });
  }
  backToList() {
    this.router.navigate(['/warehouse/egg-sales']);
  }
}
