import { Component } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { LookupService } from 'src/app/Shared/Services/lookup.service';
import { LitterSalesService } from '../litter-sales.service';
import { finalize, Observable } from 'rxjs';

@Component({
  selector: 'app-litter-sales-form',
  templateUrl: './litter-sales-form.component.html',
  styleUrl: './litter-sales-form.component.scss',
})
export class LitterSalesFormComponent {
  pages: any[] = [
    { name: 'قائمة مبيعات السبلة', route: '/warehouse/litter-sales' },
    { name: 'تسجيل بيانات بيع السبلة' },
  ];

  form!: FormGroup;
  successMesg: string = '';
  showSuccessDialog: boolean = false;
  saleId = 0;
  editMode = false;
  loaded = false;
  saving = false;
  formError = '';
  originalDate = '';

  buyersOptions: { id: number; name: string }[] = [];
  cycleOptions: { id: number; name: string }[] = [];

  farmId: number = 0;

  constructor(
    private router: Router,
    private lookupService: LookupService,
    private litterSalesService: LitterSalesService,
    private route: ActivatedRoute,
  ) {}

  ngOnInit(): void {
    this.farmId = Number(localStorage.getItem('farmId'));

    this.createForm();
    this.getBuyers();
    this.saleId = Number(this.route.snapshot.paramMap.get('id'));
    this.editMode = this.saleId > 0;
    if (this.editMode) {
      this.pages[1] = { name: 'تعديل آخر بيع سبلة' };
      this.loadSale();
    } else {
      this.getCycles(this.farmId);
    }
  }

  createForm(): void {
    this.form = new FormGroup({
      cycleId: new FormControl(null, Validators.required),
      traderId: new FormControl(null, Validators.required),
      quantity: new FormControl(null, [
        Validators.required,
        Validators.min(0.000001),
      ]),
      unitPrice: new FormControl(null, [
        Validators.required,
        Validators.min(0.000001),
      ]),
      paidAmount: new FormControl(null, [
        Validators.required,
        Validators.min(0),
      ]),
      date: new FormControl(new Date(), Validators.required),
      notes: new FormControl(null),
    });
  }

  private getCycles(farmId: number, originalCycle?: { id: number; name: string }): void {
    if (originalCycle) this.cycleOptions = [originalCycle];
    if (!farmId) {
      return;
    }

    this.lookupService
      .getActiveCycles(farmId)
      .subscribe(response => {
        this.cycleOptions = (response ?? []).map(cycle => ({ id: cycle.id, name: cycle.cycleName }));
        if (originalCycle && !this.cycleOptions.some(cycle => cycle.id === originalCycle.id)) {
          this.cycleOptions.unshift(originalCycle);
        }
      });
  }

  private loadSale(): void {
    this.litterSalesService.getSaleForEdit(this.saleId).subscribe({
      next: sale => {
        this.originalDate = sale.date;
        this.getCycles(sale.farmId, { id: sale.cycleId, name: sale.cycleName });
        this.form.patchValue({ ...sale, date: new Date(sale.date) });
        this.loaded = true;
      },
      error: error => { this.formError = error.error?.message || 'تعذر تحميل عملية بيع السبلة.'; },
    });
  }

  getBuyers(): void {
    this.lookupService.getBuyers().subscribe((response: any) => {
      this.buyersOptions =
        response?.map((item: any) => ({
          id: item.id,
          name: item.name,
        })) || [];
    });
  }

  save(): void {
    if (this.saving || (this.editMode && !this.loaded)) return;
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const payload = {
      cycleId: Number(this.form.value.cycleId),
      traderId: Number(this.form.value.traderId),
      quantity: Number(this.form.value.quantity),
      unitPrice: Number(this.form.value.unitPrice),
      paidAmount: Number(this.form.value.paidAmount),
      date: this.editMode && this.form.controls['date'].pristine ? this.originalDate : this.form.value.date,
      notes: this.form.value.notes || null,
    };

    this.saving = true;
    this.formError = '';
    const request: Observable<unknown> = this.editMode
      ? this.litterSalesService.updateSale(this.saleId, payload)
      : this.litterSalesService.createLitterSale(payload);
    request.pipe(finalize(() => { this.saving = false; })).subscribe({
      next: () => {
        this.successMesg = this.editMode ? 'تم تعديل بيع السبلة.' : 'تم تسجيل بيع السبلة.';
        this.showSuccessDialog = true;
      },
      error: error => {
        this.formError = typeof error.error === 'string' && error.status === 400
          ? error.error : error.error?.message || 'تعذر حفظ بيع السبلة.';
      },
    });
  }

  backToList(): void {
    this.router.navigate(['/warehouse/litter-sales']);
  }
}
