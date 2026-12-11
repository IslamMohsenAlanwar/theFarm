import { Component } from '@angular/core';
import { CashBoxService } from '../cash-box.service';
import { Router } from '@angular/router';
import { ListColumn } from 'src/app/Shared/Models/list-columns';
import { PageResult } from 'src/app/Shared/Models/page-result';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { LookupService } from 'src/app/Shared/Services/lookup.service';

@Component({
  selector: 'app-cash-box-list',
  templateUrl: './cash-box-list.component.html',
  styleUrl: './cash-box-list.component.scss',
})
export class CashBoxListComponent {
  columns: ListColumn[] = [];
  pageResult: PageResult = { items: [] };

  selectedItem: any;

  showConfirmDeleteDialog: boolean = false;
  showSuccessDialog: boolean = false;
  showForm: boolean = false;

  incomeCashMode: boolean = false;

  successMesg: string = '';

  showWarnningDialog: boolean = false;

  searchMode: boolean = false;
  maxResultCount: number = 7;
  skipCount: number = 0;
  searchReset: boolean = false;

  form!: FormGroup;

  expenseCategoryOptions: { id: number; name: string }[] = [];

  constructor(
    private cashBoxService: CashBoxService,
    private router: Router,
    private lookupService: LookupService
  ) {}

  ngOnInit(): void {
    this.intializeListCoulmns();
    this.createForm();
    this.getExpenseCategories();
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
        field: 'date',
        hide: false,
        header: 'التاريخ',
        isDate: true,
      }),

      new ListColumn({
        field: 'displayName',
        objectName: 'type',
        hide: false,
        header: 'النوع',
        isObject: true,
      }),

      new ListColumn({
        field: 'displayName',
        objectName: 'category',
        hide: false,
        header: 'الفئة',
        isObject: true,
      }),

      new ListColumn({
        field: 'amount',
        hide: false,
        header: 'المبلغ',
      }),

      new ListColumn({
        field: 'notes',
        hide: false,
        header: 'ملاحظات',
      }),
    ];
  }

  createForm() {
    this.form = new FormGroup({
      id: new FormControl(0),

      amount: new FormControl(
        null,
        Validators.required
      ),

      notes: new FormControl(
        '',
        Validators.required
      ),

      date: new FormControl(
        null,
        Validators.required
      ),

      category: new FormControl(null),
    });
  }

  getExpenseCategories() {
    this.lookupService
      .getCategories()
      .subscribe((response: any) => {
        this.expenseCategoryOptions = (response || [])
          .filter((item: any) =>
            [5, 7, 8, 10].includes(item.id)
          )
          .map((item: any) => ({
            id: item.id,
            name: item.displayName,
          }));
      });
  }

  getPage() {
    this.cashBoxService
      .getAll(
        this.maxResultCount,
        this.skipCount
      )
      .subscribe((response: any) => {
        this.pageResult.items =
          response.transactions || [];

        this.pageResult.records =
          response.totalCount;
      });
  }

  onPageChanged(event: any) {
    this.maxResultCount = event.rows;
    this.skipCount = event.first;

    this.getPage();
  }

  resetSearch() {
    this.searchReset = true;
    this.searchMode = false;
    this.skipCount = 0;

    this.getPage();
  }

  addNewIncomeCash() {
    this.incomeCashMode = true;

    this.form.reset();

    this.form
      .get('category')
      ?.clearValidators();

    this.form
      .get('category')
      ?.updateValueAndValidity();

    this.showForm = true;
  }

  addNewOutcomeCash() {
    this.incomeCashMode = false;

    this.form.reset();

    this.form
      .get('category')
      ?.setValidators(
        Validators.required
      );

    this.form
      .get('category')
      ?.updateValueAndValidity();

    this.showForm = true;
  }

  save() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    if (this.incomeCashMode) {
      this.cashBoxService
        .createIncomeCash(
          this.form.value
        )
        .subscribe(() => {
          this.showForm = false;

          this.showSuccessDialog = true;

          this.successMesg =
            'تمت إضافة الإيراد بنجاح';
        });

    } else {
      this.cashBoxService
        .createOutcomeCash(
          this.form.value
        )
        .subscribe(() => {
          this.showForm = false;

          this.showSuccessDialog = true;

          this.successMesg =
            'تمت إضافة المصروف بنجاح';
        });
    }
  }

  delete(item: any) {
    this.selectedItem = item;

    this.showConfirmDeleteDialog = true;
  }

  submitDelete() {
    if (!this.selectedItem?.id) {
      return;
    }

    this.cashBoxService
      .deleteOtherTransaction(
        this.selectedItem.id
      )
      .subscribe(() => {
        this.showConfirmDeleteDialog = false;

        this.showSuccessDialog = true;

        this.successMesg =
          'تم حذف الحركة بنجاح';

        this.getPage();
      });
  }

  close() {
    this.showForm = false;

    this.showConfirmDeleteDialog = false;

    this.showWarnningDialog = false;
  }

  backToList() {
    this.showForm = false;

    this.showSuccessDialog = false;

    this.showConfirmDeleteDialog = false;

    this.getPage();
  }

  back() {
    this.showWarnningDialog = false;
  }
}
