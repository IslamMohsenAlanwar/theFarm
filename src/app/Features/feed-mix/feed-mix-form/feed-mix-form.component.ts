import { Component, DestroyRef } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { catchError, distinctUntilChanged, EMPTY, expand, finalize, map, Observable, reduce, switchMap } from 'rxjs';
import {
  FormGroup,
  FormBuilder,
  Validators,
  FormArray,
  FormControl,
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { LookupService } from 'src/app/Shared/Services/lookup.service';
import { FeedMixService } from '../feed-mix.service';
import { ItemsService } from 'src/app/Shared/Services/items.service';
import { WarehouseService } from '../../warehouse/warehouse.service';

@Component({
  selector: 'app-feed-mix-form',
  templateUrl: './feed-mix-form.component.html',
  styleUrl: './feed-mix-form.component.scss',
})
export class FeedMixFormComponent {
  pages = [
    { name: 'خلطات العلف', route: '/feed-mix' },
    { name: 'تسجيل خلطة علف' },
  ];

  form!: FormGroup;
  editMode = false;
  mixId = 0;
  editReady = false;
  saving = false;
  formError = '';
  private originalType?: { id: number; name: string };
  private originalItems: { id: number; name: string }[] = [];
  originalQuantities = new Map<number, number>();

  feedTypeOptions: { id: number; name: string }[] = [];
  warehouseOptions: { id: number; name: string }[] = [];
  itemOptions: { id: number; name: string }[] = [];
  selectedItems: any[] = [];
  stockByItem = new Map<number, number>();
  stockStatus: 'idle' | 'loading' | 'ready' | 'error' = 'idle';
  farmId: any;
  successMesg = '';
  showSuccessDialog = false;
  currentItemIndex = 0;
  maxResultCount: number = 7;
  skipCount: number = 0;
  constructor(
    private fb: FormBuilder,
    private router: Router,
    private feedMixService: FeedMixService,
    private lookupService: LookupService,
    private activatedRoute: ActivatedRoute,
    private itemService: ItemsService,
    private warehouseService: WarehouseService,
    private destroyRef: DestroyRef,
  ) {}

  ngOnInit(): void {
    this.farmId = Number(localStorage.getItem('farmId'));
    this.mixId = Number(this.activatedRoute.snapshot.paramMap.get('id'));
    this.editMode = this.mixId > 0;
    this.createForm();
    this.watchWarehouseStock();
    if (this.editMode) {
      this.pages = [
        { name: 'خلطات العلف', route: '/feed-mix' },
        { name: 'تعديل خلطة علف' },
      ];
      this.getById();
    }
    this.loadDropdowns();
  }

  loadDropdowns() {
    this.lookupService.getFeedTypes().subscribe((res: any) => {
      this.feedTypeOptions = res.feedTypes || [];
      this.includeOriginalOptions();
    });
    if (!this.editMode) this.lookupService
      .getWarehouseByFarmId(this.farmId)
      .subscribe((res: any) => {
        this.warehouseOptions = res ? [res] : [];
        if (res && !this.form.get('warehouseId')?.value) {
          this.form.get('warehouseId')?.setValue(res.id);
        }
      });
    //need lookup
    this.itemService
      .getItems(100, this.skipCount, 1)
      .subscribe((res: any) => {
        this.itemOptions =
          res.items.map((item: any) => {
            return { name: item.name, id: item.id };
          }) || [];
        this.includeOriginalOptions();
      });
  }

  private watchWarehouseStock(): void {
    const pageSize = 100;
    this.form.controls['warehouseId'].valueChanges.pipe(
      distinctUntilChanged(),
      switchMap((warehouseId: number | null) => {
        this.stockByItem = new Map();
        this.stockStatus = warehouseId ? 'loading' : 'idle';
        if (!warehouseId) return EMPTY;

        const loadPage = (offset: number) => this.warehouseService
          .getWarehouseItem(warehouseId, pageSize, offset)
          .pipe(map(page => ({ ...page, nextOffset: offset + page.items.length })));

        return loadPage(0).pipe(
          expand(page => page.items.length && page.nextOffset < page.totalCount
            ? loadPage(page.nextOffset)
            : EMPTY),
          reduce((stock, page) => {
            for (const item of page.items) stock.set(item.itemId, item.quantity);
            return stock;
          }, new Map<number, number>()),
          catchError(() => {
            this.stockStatus = 'error';
            return EMPTY;
          }),
        );
      }),
      takeUntilDestroyed(this.destroyRef),
    ).subscribe(stock => {
      this.stockByItem = stock;
      this.stockStatus = 'ready';
    });
  }
  createForm() {
    this.form = new FormGroup({
      id: new FormControl(),
      feedTypeId: new FormControl(null, Validators.required),
      warehouseId: new FormControl(null, Validators.required),
      items: this.fb.array([this.createItemGroup()]),
    });
  }
  createItemGroup(itemId: number | null = null, quantity: number | null = null): FormGroup {
    return this.fb.group({
      id: [0],
      itemId: [itemId, Validators.required],
      quantity: [quantity, [Validators.required, Validators.min(0.000001)]],
    });
  }

  get items(): FormArray {
    return this.form.get('items') as FormArray;
  }

  private includeOriginalOptions(): void {
    if (this.originalType && !this.feedTypeOptions.some(option => option.id === this.originalType?.id)) {
      this.feedTypeOptions = [...this.feedTypeOptions, this.originalType];
    }
    for (const item of this.originalItems) {
      if (!this.itemOptions.some(option => option.id === item.id)) this.itemOptions.push(item);
    }
  }

  private getById() {
    this.feedMixService.getForEdit(this.mixId).subscribe({
      next: mix => {
        this.warehouseOptions = [mix.warehouse];
        this.originalType = { id: mix.feedTypeId, name: mix.feedTypeName };
        this.originalItems = mix.items.map(item => ({ id: item.itemId, name: item.itemName }));
        this.originalQuantities = new Map(mix.items.map(item => [item.itemId, item.quantity]));
        this.includeOriginalOptions();
        this.form.patchValue({ feedTypeId: mix.feedTypeId, warehouseId: mix.warehouse.id });
        this.items.clear();
        this.selectedItems = mix.items.map(item => item.itemId);
        for (const item of mix.items) this.items.push(this.createItemGroup(item.itemId, item.quantity));
        if (!this.items.length) this.items.push(this.createItemGroup());
        this.currentItemIndex = this.items.length - 1;
        this.editReady = true;
      },
      error: error => { this.formError = error.error?.message || 'تعذر تحميل خلطة العلف.'; },
    });
  }

  getAvailableItems(index: number) {
    const selectedBeforeCurrent = this.selectedItems.filter(
      (_, i) => i !== index
    );
    return this.itemOptions.filter(
      (item) => !selectedBeforeCurrent.includes(item.id)
    );
  }

  onSelectionChange(id: any, index: number) {
    this.selectedItems[index] = id;
  }

  addRow() {
    this.items.push(this.createItemGroup());
    this.currentItemIndex++;
  }

  deleteRow(index: number) {
    this.items.removeAt(index);
    this.selectedItems.splice(index, 1);
    this.currentItemIndex = this.items.length - 1;
  }

  isCurrentRowInvalid(): boolean {
    const row = this.items.at(this.currentItemIndex);
    if (!row) return false;
    const itemId = row.get('itemId')?.value;
    const quantity = row.get('quantity')?.value;
    return !itemId || quantity === null || quantity === undefined;
  }

  save() {
    if (this.form.invalid || !this.items.length || this.saving || (this.editMode && !this.editReady)) return;
    this.formError = '';
    this.saving = true;
    const formValue = this.form.value;
    formValue.items = formValue.items.map((item: { itemId: number; quantity: number }) => ({
      itemId: item.itemId,
      quantity: Number(item.quantity),
    }));
    const request: Observable<unknown> = this.editMode
      ? this.feedMixService.update(this.mixId, formValue)
      : this.feedMixService.create(formValue);
    request.pipe(finalize(() => { this.saving = false; })).subscribe({
      next: () => {
        this.successMesg = this.editMode ? 'تم تعديل خلطة العلف وتحديث المخزون.' : 'تمت إضافة خلطة العلف.';
        this.showSuccessDialog = true;
      },
      error: error => { this.formError = error.error?.message || 'تعذر حفظ خلطة العلف.'; },
    });
  }

  restrictNegative(event: KeyboardEvent) {
    if (['-', '+', 'ArrowUp', 'ArrowDown'].includes(event.key))
      event.preventDefault();
  }

  backToList() {
    this.router.navigate(['/feed-mix']);
  }
}
