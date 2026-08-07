import { Component } from '@angular/core';
import {
  FormGroup,
  FormControl,
  Validators,
  FormBuilder,
  FormArray,
} from '@angular/forms';
import { WarehouseService } from '../warehouse.service';
import { Router } from '@angular/router';
import { LookupService } from 'src/app/Shared/Services/lookup.service';

@Component({
  selector: 'app-opening-balance',
  templateUrl: './opening-balance.component.html',
  styleUrl: './opening-balance.component.scss',
})
export class OpeningBalanceComponent {
  pages = [
    { name: 'المخزن', route: 'warehouse/items-medicine' },
    { name: 'الرصيد الافتتاحي' },
  ];

  form!: FormGroup;

  successMesg: string = '';
  showSuccessDialog: boolean = false;

  itemTypes: any[] = [];
  selectedItems: any[] = [];

  currentItemIndex: number = 0;
  currentItemRowInvalid: boolean = false;

  warehouseOptions: { id: number; name: string }[] = [];
  farmId: number = 0;

  constructor(
    private lookupService: LookupService,
    private fb: FormBuilder,
    private warehouseService: WarehouseService,
    private router: Router,
  ) {}

  ngOnInit(): void {
    this.farmId = Number(localStorage.getItem('farmId'));

    this.createForm();
    this.getDropdowns();
  }

  getDropdowns(): void {
    this.lookupService.getStoreItems().subscribe((response: any) => {
      this.itemTypes = response || [];
    });

    this.lookupService
      .getWarehouseByFarmId(this.farmId)
      .subscribe((response: any) => {
        this.warehouseOptions = response ? [{ ...response }] : [];

        if (response?.id) {
          this.form.get('warehouseId')?.setValue(response.id);
        }
      });
  }

  createForm(): void {
    this.form = new FormGroup({
      warehouseId: new FormControl(null, Validators.required),
      date: new FormControl(new Date(), Validators.required),

      items: this.fb.array([this.createItemRow()]),
    });
  }

  createItemRow(): FormGroup {
    return this.fb.group({
      itemId: [null, Validators.required],
      quantity: [
        null,
        [Validators.required, Validators.min(0.01)],
      ],
      pricePerKg: [
        null,
        [Validators.required, Validators.min(0)],
      ],
    });
  }

  get items(): FormArray {
    return this.form.get('items') as FormArray;
  }

  getAvailableItems(index: number): any[] {
    const selectedBeforeCurrent = this.selectedItems.filter(
      (_, selectedIndex) => selectedIndex !== index,
    );

    return this.itemTypes.filter(
      (itemType) => !selectedBeforeCurrent.includes(itemType.id),
    );
  }

  onSelectionChange(itemId: any, index: number): void {
    this.selectedItems[index] = itemId;
  }

  addRow(): void {
    if (this.isCurrentItemRowInvalid()) {
      this.items.at(this.currentItemIndex)?.markAllAsTouched();
      return;
    }

    this.items.push(this.createItemRow());
    this.currentItemIndex = this.items.length - 1;
  }

  deleteRow(index: number): void {
    if (this.items.length === 1) {
      return;
    }

    this.items.removeAt(index);
    this.selectedItems.splice(index, 1);

    this.currentItemIndex =
      this.items.length > 0 ? this.items.length - 1 : 0;
  }

  isCurrentItemRowInvalid(): boolean {
    const rowForm = this.items.at(this.currentItemIndex);

    if (!rowForm) {
      return false;
    }

    this.currentItemRowInvalid = rowForm.invalid;

    return this.currentItemRowInvalid;
  }

  restrictNegative(event: KeyboardEvent): void {
    if (
      event.key === '-' ||
      event.key === '+' ||
      event.key === 'ArrowUp' ||
      event.key === 'ArrowDown'
    ) {
      event.preventDefault();
    }
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const payload = {
      warehouseId: Number(this.form.value.warehouseId),
      date: this.form.value.date,
      items: this.form.value.items.map((item: any) => ({
        itemId: Number(item.itemId),
        quantity: Number(item.quantity),
        pricePerKg: Number(item.pricePerKg),
      })),
    };

    this.warehouseService
      .createOpeningBalance(payload)
      .subscribe(() => {
        this.successMesg = 'تم تسجيل الرصيد الافتتاحي للمخزن بنجاح';
        this.showSuccessDialog = true;
      });
  }

  backToList(): void {
    this.router.navigate(['warehouse/items-medicine']);
  }
}