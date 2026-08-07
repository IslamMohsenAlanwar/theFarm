import { Component } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { LookupService } from 'src/app/Shared/Services/lookup.service';
import { LitterSalesService } from '../litter-sales.service';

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

  buyersOptions: { id: number; name: string }[] = [];
  cycleOptions: { id: number; name: string }[] = [];

  farmId: number = 0;

  constructor(
    private router: Router,
    private lookupService: LookupService,
    private litterSalesService: LitterSalesService,
  ) {}

  ngOnInit(): void {
    this.farmId = Number(localStorage.getItem('farmId'));

    this.createForm();
    this.getCycles();
    this.getBuyers();
  }

  createForm(): void {
    this.form = new FormGroup({
      cycleId: new FormControl(null, Validators.required),
      traderId: new FormControl(null, Validators.required),
      quantity: new FormControl(null, [
        Validators.required,
        Validators.min(0.01),
      ]),
      unitPrice: new FormControl(null, [
        Validators.required,
        Validators.min(0),
      ]),
      paidAmount: new FormControl(null, [
        Validators.required,
        Validators.min(0),
      ]),
      date: new FormControl(new Date(), Validators.required),
      notes: new FormControl(null),
    });
  }

  getCycles(): void {
    if (!this.farmId) {
      return;
    }

    this.lookupService
      .getActiveCycles(this.farmId)
      .subscribe((response: any) => {
        this.cycleOptions =
          response?.map((item: any) => ({
            id: item.id,
            name: item.cycleName,
          })) || [];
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
      date: this.form.value.date,
      notes: this.form.value.notes || null,
    };

    this.litterSalesService.createLitterSale(payload).subscribe(() => {
      this.successMesg =
        'تم إضافة بيانات بيع السبلة بنجاح، يمكنك المتابعة';
      this.showSuccessDialog = true;
    });
  }

  backToList(): void {
    this.router.navigate(['/warehouse/litter-sales']);
  }
}