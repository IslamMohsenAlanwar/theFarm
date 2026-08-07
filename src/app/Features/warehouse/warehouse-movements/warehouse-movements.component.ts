import { Component } from '@angular/core';
import {
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';

import { ListColumn } from 'src/app/Shared/Models/list-columns';
import { PageResult } from 'src/app/Shared/Models/page-result';
import { LookupService } from 'src/app/Shared/Services/lookup.service';

import { WarehouseMovementsService } from '../warehouse-movements.service';

@Component({
  selector: 'app-warehouse-movements',
  templateUrl: './warehouse-movements.component.html',
  styleUrl: './warehouse-movements.component.scss',
})
export class WarehouseMovementsComponent {
  columns: ListColumn[] = [];

  pageResult: PageResult = {
    items: [],
  };

  maxResultCount: number = 7;
  skipCount: number = 0;
  searchMode: boolean = false;

  // Dialogs
  showExternalIssueDialog: boolean = false;
  showSupplierReturnDialog: boolean = false;
  showDamageDialog: boolean = false;

  // Success Dialog
  showSuccessDialog: boolean = false;
  successMesg: string = '';

  // Forms
  externalIssueForm!: FormGroup;
  supplierReturnForm!: FormGroup;
  damageForm!: FormGroup;

  // Dropdowns
  warehouseOptions: { id: number; name: string }[] = [];
  itemOptions: { id: number; name: string }[] = [];
  traderOptions: { id: number; name: string }[] = [];

  settlementTypeOptions: { id: number; name: string }[] = [
    {
      id: 1,
      name: 'خصم من مديونية المورد',
    },
    {
      id: 2,
      name: 'استرداد نقدي إلى الخزنة',
    },
    {
      id: 3,
      name: 'رصيد دائن لدى المورد',
    },
  ];

  farmId: number = 0;

  constructor(
    private warehouseMovementsService: WarehouseMovementsService,
    private lookupService: LookupService
  ) { }

  ngOnInit(): void {
    this.farmId = Number(localStorage.getItem('farmId'));

    this.initializeColumns();

    this.createExternalIssueForm();
    this.createSupplierReturnForm();
    this.createDamageForm();

    this.getDropdowns();

    this.getPage();
  }

  initializeColumns(): void {
    this.columns = [
      new ListColumn({
        field: '',
        hide: false,
        header: '#',
        width: 5,
        isIndex: true,
      }),

      new ListColumn({
        field: 'itemName',
        hide: false,
        header: 'الصنف',
      }),

      new ListColumn({
        field: 'movementTypeName',
        hide: false,
        header: 'نوع الحركة',
      }),

      new ListColumn({
        field: 'quantity',
        hide: false,
        header: 'الكمية',
      }),

      new ListColumn({
        field: 'pricePerKg',
        hide: false,
        header: 'سعر الوحدة',
      }),

      new ListColumn({
        field: 'date',
        hide: false,
        header: 'التاريخ',
        isDate: true,
      }),

      new ListColumn({
        field: 'traderName',
        hide: false,
        header: 'المورد',
      }),

      new ListColumn({
        field: 'settlementTypeName',
        hide: false,
        header: 'نوع التسوية',
      }),

      new ListColumn({
        field: 'destination',
        hide: false,
        header: 'الجهة',
      }),

      new ListColumn({
        field: 'reason',
        hide: false,
        header: 'السبب',
      }),

      new ListColumn({
        field: 'notes',
        hide: false,
        header: 'ملاحظات',
      }),
    ];
  }

  createExternalIssueForm(): void {
    this.externalIssueForm = new FormGroup({
      warehouseId: new FormControl(
        null,
        Validators.required
      ),

      itemId: new FormControl(
        null,
        Validators.required
      ),

      quantity: new FormControl(
        null,
        [
          Validators.required,
          Validators.min(0.01),
        ]
      ),

      date: new FormControl(
        new Date(),
        Validators.required
      ),

      destination: new FormControl(
        null,
        Validators.required
      ),

      reason: new FormControl(
        null,
        Validators.required
      ),

      notes: new FormControl(null),
    });
  }

  createSupplierReturnForm(): void {
    this.supplierReturnForm = new FormGroup({
      warehouseId: new FormControl(
        null,
        Validators.required
      ),

      traderId: new FormControl(
        null,
        Validators.required
      ),

      itemId: new FormControl(
        null,
        Validators.required
      ),

      quantity: new FormControl(
        null,
        [
          Validators.required,
          Validators.min(0.01),
        ]
      ),

      pricePerKg: new FormControl(
        null,
        [
          Validators.required,
          Validators.min(0.01),
        ]
      ),

      settlementType: new FormControl(
        null,
        Validators.required
      ),

      date: new FormControl(
        new Date(),
        Validators.required
      ),

      reason: new FormControl(
        null,
        Validators.required
      ),

      notes: new FormControl(null),
    });
  }

  createDamageForm(): void {
    this.damageForm = new FormGroup({
      warehouseId: new FormControl(
        null,
        Validators.required
      ),

      itemId: new FormControl(
        null,
        Validators.required
      ),

      quantity: new FormControl(
        null,
        [
          Validators.required,
          Validators.min(0.01),
        ]
      ),

      date: new FormControl(
        new Date(),
        Validators.required
      ),

      reason: new FormControl(
        null,
        Validators.required
      ),

      notes: new FormControl(null),
    });
  }

  getDropdowns(): void {
    if (this.farmId) {
      this.lookupService
        .getWarehouseByFarmId(this.farmId)
        .subscribe((response: any) => {
          this.warehouseOptions = response
            ? [
              {
                id: response.id,
                name: response.name,
              },
            ]
            : [];
        });
    }

    this.lookupService
      .getStoreItems()
      .subscribe((response: any) => {
        this.itemOptions = (response || []).map(
          (item: any) => ({
            id: item.id,
            name: item.name,
          })
        );
      });

    this.lookupService
      .getSuppliers()
      .subscribe((response: any) => {
        this.traderOptions = (response || []).map(
          (item: any) => ({
            id: item.id,
            name: item.name,
          })
        );
      });
  }

  getPage(): void {
    this.warehouseMovementsService
      .getAll(
        this.maxResultCount,
        this.skipCount
      )
      .subscribe((response: any) => {
        this.pageResult.items = (
          response.movements || []
        ).map(
          (movement: any) => ({
            id: movement.id,

            itemName:
              movement.item?.name || '-',

            movementTypeName:
              movement.movementType?.displayName || '-',

            quantity:
              movement.quantity,

            pricePerKg:
              movement.pricePerKg,

            date:
              movement.date,

            traderName:
              movement.trader?.name || '-',

            settlementTypeName:
              movement.settlementType?.displayName || '-',

            destination:
              movement.destination || '-',

            reason:
              movement.reason || '-',

            notes:
              movement.notes || '-',
          })
        );

        this.pageResult.records =
          response.totalCount;
      });
  }

  onPageChanged(event: any): void {
    this.maxResultCount = event.rows;
    this.skipCount = event.first;

    this.getPage();
  }

  openExternalIssueDialog(): void {
    this.externalIssueForm.reset();

    this.externalIssueForm.patchValue({
      date: new Date(),
    });

    this.showExternalIssueDialog = true;
  }

  saveExternalIssue(): void {
    if (this.externalIssueForm.invalid) {
      this.externalIssueForm.markAllAsTouched();
      return;
    }

    this.warehouseMovementsService
      .createExternalIssue(
        this.externalIssueForm.value
      )
      .subscribe(() => {
        this.showExternalIssueDialog = false;

        this.successMesg =
          'تم تسجيل صرف المخزون بنجاح';

        this.showSuccessDialog = true;

        this.getPage();
      });
  }

  openSupplierReturnDialog(): void {
    this.supplierReturnForm.reset();

    this.supplierReturnForm.patchValue({
      date: new Date(),
    });

    this.showSupplierReturnDialog = true;
  }

  saveSupplierReturn(): void {
    if (this.supplierReturnForm.invalid) {
      this.supplierReturnForm.markAllAsTouched();
      return;
    }

    this.warehouseMovementsService
      .createSupplierReturn(
        this.supplierReturnForm.value
      )
      .subscribe(() => {
        this.showSupplierReturnDialog = false;

        this.successMesg =
          'تم تسجيل مرتجع المورد بنجاح';

        this.showSuccessDialog = true;

        this.getPage();
      });
  }

  openDamageDialog(): void {
    this.damageForm.reset();

    this.damageForm.patchValue({
      date: new Date(),
    });

    this.showDamageDialog = true;
  }

  saveDamage(): void {
    if (this.damageForm.invalid) {
      this.damageForm.markAllAsTouched();
      return;
    }

    this.warehouseMovementsService
      .createDamage(
        this.damageForm.value
      )
      .subscribe(() => {
        this.showDamageDialog = false;

        this.successMesg =
          'تم تسجيل التالف بنجاح';

        this.showSuccessDialog = true;

        this.getPage();
      });
  }

  closeDialogs(): void {
    this.showExternalIssueDialog = false;
    this.showSupplierReturnDialog = false;
    this.showDamageDialog = false;
  }

  closeSuccessDialog(): void {
    this.showSuccessDialog = false;
  }
}