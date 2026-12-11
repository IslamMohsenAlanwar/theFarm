import { Component } from '@angular/core';
import {
  FormGroup,
  FormControl,
  Validators,
  FormBuilder,
  FormArray,
} from '@angular/forms';
import { PurchaseLine, WarehouseService } from '../warehouse.service';
import { Router } from '@angular/router';
import { LookupService } from 'src/app/Shared/Services/lookup.service';
import { finalize, Observable } from 'rxjs';

@Component({
  selector: 'app-incoming-stock',
  templateUrl: './incoming-stock.component.html',
  styleUrl: './incoming-stock.component.scss',
})
export class IncomingStockComponent {
  pages = [
    { name: 'المخزن', route: 'warehouse/items-medicine' },
    { name: 'توريد أصناف وأدوية' },
  ];
  form!: FormGroup;
  editMode: boolean = false;
  referenceId = 0;
  originalDate = '';
  loading = false;
  saving = false;
  formMessage = '';
  roomOptions: { id: number; name: string }[] = [];
  traderOptions: { id: number; name: string }[] = [];
  successMesg: string = '';
  showSuccessDialog: boolean = false;
  itemTypes: any[] = [];
  selectedItems: any[] = [];
  currentItemIndex: number = 0;
  currentItemRowInvalid: boolean = false;
  warehouseOptions: { id: number; name: string }[] = [];
  farmId: any;
  constructor(
    private lookupService: LookupService,
    private fb: FormBuilder,
    private warehouseService: WarehouseService,
    private router: Router,
  ) { }
  ngOnInit(): void {
    this.farmId = Number(localStorage.getItem('farmId'));
    this.createForm();
    this.getDropdowns();
  }

  getDropdowns() {
    this.lookupService.getStoreItems().subscribe((response: any) => {
      this.itemTypes = response;
    });
    this.lookupService.getSuppliers().subscribe((response: any) => {
      this.traderOptions = response?.map((item: any) => {
        return {
          id: item.id,
          name: item.name,
        };
      });
    });
    this.lookupService
      .getWarehouseByFarmId(this.farmId)
      .subscribe((res: any) => {
        this.warehouseOptions = res ? [{ ...res }] : [];
        if (res && !this.form.controls['warehouseId'].value)
          this.form.controls['warehouseId'].setValue(res.id);
      });
  }
  createForm() {
    this.form = new FormGroup({
      id: new FormControl(),
      warehouseId: new FormControl(null, Validators.required),
      traderId: new FormControl(null, Validators.required),
      paidAmount: new FormControl(null, [Validators.required, Validators.min(0)]),
      date: new FormControl(new Date(Date.now()), Validators.required),
      Items: this.fb.array([this.createLine()]),
    });
  }
  get Items() {
    return this.form.get('Items') as FormArray;
  }
  getAvailableItems(index: number): any[] {
    const selectedBeforeCurrent = this.selectedItems.filter(
      (_, i) => i !== index,
    );
    return this.itemTypes.filter(
      (itemType) => !selectedBeforeCurrent.includes(itemType.id),
    );
  }
  onSelectionChange(id: any, index: number): void {
    this.selectedItems[index] = id;
  }

  addRow() {
    this.Items.push(this.createLine());
    this.currentItemIndex++;
  }

  private createLine(line?: PurchaseLine) {
    return this.fb.group({
      itemId: [line?.itemId ?? null, Validators.required],
      quantity: [line?.quantity ?? null, [Validators.required, Validators.min(0.000001)]],
      pricePerKg: [line?.pricePerKg ?? null, [Validators.required, Validators.min(0)]],
    });
  }

  loadLatestPurchase(): void {
    const warehouseId = this.form.controls['warehouseId'].value;
    if (!warehouseId || this.loading || this.saving) return;
    this.formMessage = '';
    this.loading = true;
    this.warehouseService.getLatestPurchase(warehouseId)
      .pipe(finalize(() => { this.loading = false; }))
      .subscribe({
        next: purchase => {
          if (!purchase) {
            this.formMessage = 'مفيش توريدات مسجلة للمخزن ده.';
            return;
          }
          this.editMode = true;
          this.referenceId = purchase.referenceId;
          this.originalDate = purchase.date;
          this.form.patchValue({
            warehouseId: purchase.warehouseId, traderId: purchase.traderId,
            paidAmount: purchase.paidAmount, date: new Date(purchase.date),
          });
          this.form.controls['date'].markAsPristine();
          this.Items.clear();
          this.selectedItems = purchase.items.map(line => line.itemId);
          for (const line of purchase.items) this.Items.push(this.createLine(line));
          this.currentItemIndex = this.Items.length - 1;
        },
        error: error => { this.formMessage = error.error?.message || 'تعذر تحميل آخر توريد.'; },
      });
  }
  deleteRow(rowId: number): void {
    this.Items.removeAt(rowId);
    this.selectedItems.splice(rowId, 1);
    this.currentItemIndex = this.Items.length > 0 ? this.Items.length - 1 : 0;
  }

  isCurrentFeedItemRowInvalid(): boolean {
    const rowForm = this.Items.at(this.currentItemIndex);
    if (rowForm) {
      const itemId = rowForm.get('itemId')?.value;
      const pricePerKg = rowForm.get('pricePerKg')?.value;
      const quantity = rowForm.get('quantity')?.value;

      return (this.currentItemRowInvalid =
        !itemId ||
        quantity === null ||
        quantity === undefined ||
        pricePerKg === null ||
        pricePerKg === undefined);
    }
    return false;
  }
  restrictNagtive(event: KeyboardEvent) {
    if (
      event.key === '-' ||
      event.key === '+' ||
      event.key === 'ArrowUp' ||
      event.key === 'ArrowDown'
    ) {
      event.preventDefault();
    }
  }
  save() {
    if (this.form.invalid || !this.Items.length || this.saving || this.loading) return;
    this.formMessage = '';
    this.saving = true;
    const { Items, ...header } = this.form.value;
    const body = {
      ...header, items: Items,
      date: this.editMode && this.form.controls['date'].pristine ? this.originalDate : header.date,
    };
    const request: Observable<unknown> = this.editMode
      ? this.warehouseService.updateLatestPurchase(this.referenceId, body)
      : this.warehouseService.createTransaction(body);
    request.pipe(finalize(() => { this.saving = false; })).subscribe({
      next: () => {
        this.successMesg = this.editMode ? 'تم تعديل آخر توريد وتحديث الحسابات.' : 'تم تسجيل التوريد وتحديث المخزن.';
        this.showSuccessDialog = true;
      },
      error: error => {
        this.formMessage = error.error?.message || (typeof error.error === 'string' && error.status === 400
          ? error.error : 'تعذر حفظ التوريد.');
      },
    });
  }
  backToList() {
    this.router.navigate(['warehouse/items-medicine']);
  }
}
