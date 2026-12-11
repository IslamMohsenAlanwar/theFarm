import { Component } from '@angular/core';
import { formatDate } from '@angular/common';
import {
  FormGroup,
  FormControl,
  Validators,
  FormBuilder,
  FormArray,
} from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { LookupService } from 'src/app/Shared/Services/lookup.service';
import { EggProductionService } from '../egg-production.service';
import { finalize } from 'rxjs';

@Component({
  selector: 'app-egg-production-form',
  templateUrl: './egg-production-form.component.html',
  styleUrl: './egg-production-form.component.scss',
})
export class EggProductionFormComponent {
  pages: any = [
    { name: 'قائمة إنتاج البيض', route: '/warehouse/egg-production' },
    { name: 'تسجيل بيانات إنتاج البيض' },
  ];
  form!: FormGroup;
  editMode: boolean = false;
  recordId = 0;
  editReady = false;
  loading = false;
  saving = false;
  formError = '';
  successMesg: string = '';
  showSuccessDialog: boolean = false;
  roomOptions: { id: number; name: string }[] = [];
  cycleOptions: { id: number; name: string; barnId: number; barnName: string }[] = [];
  farmId = 0;
  currentDetailIndex: number = 0;
  eggQualityOptions = [
    { id: 1, name: 'سليم' },
    { id: 2, name: 'كسر' },
    { id: 3, name: 'دبل' },
    { id: 4, name: 'فرزة' },
  ];
  constructor(
    private router: Router,
    private activatedRoute: ActivatedRoute,
    private eggProductionService: EggProductionService,
    private lookupService: LookupService,
    private fb: FormBuilder,
  ) {}
  ngOnInit(): void {
    this.farmId = Number(localStorage.getItem('farmId'));
    this.recordId = Number(this.activatedRoute.snapshot.paramMap.get('id'));
    this.editMode = this.recordId > 0;
    this.createForm();
    if (this.editMode) {
      this.pages = [
        { name: 'قائمة إنتاج البيض', route: '/warehouse/egg-production' },
        { name: 'تعديل بيانات إنتاج البيض' },
      ];
      this.getById();
      return;
    }
    if (this.farmId) {
      this.loadCycles(this.farmId);
    }
  }

  createForm() {
    this.form = new FormGroup({
      id: new FormControl(),
      cycleId: new FormControl(null, Validators.required),
      farmId: new FormControl(this.farmId),
      barnId: new FormControl(null, Validators.required),
      date: new FormControl(new Date(Date.now()), Validators.required),
      notes: new FormControl<string | null>(null),
      details: this.fb.array([this.createDetailRow()]),
    });
  }
  get Details() {
    return this.form.get('details') as FormArray;
  }
  getAvailableEggQualities(index: number) {
    const selectedBeforeCurrent = this.Details.controls
      .map((c: any, i: any) =>
        i !== index ? c.get('eggQuality')?.value : null,
      )
      .filter((v: any) => v !== null && v !== undefined);

    return this.eggQualityOptions.filter(
      (opt) => !selectedBeforeCurrent.includes(opt.id),
    );
  }
  addDetailRow() {
    this.Details.push(this.createDetailRow());
    this.currentDetailIndex = this.Details.length - 1;
  }

  private createDetailRow(eggQuality: number | null = null, cartonsCount: number | null = null) {
    return this.fb.group({
      eggQuality: [eggQuality, Validators.required],
      cartonsCount: [cartonsCount, [Validators.required, Validators.min(0.000001)]],
    });
  }

  deleteDetailRow(index: number) {
    this.Details.removeAt(index);
    this.currentDetailIndex =
      this.Details.length > 0 ? this.Details.length - 1 : 0;
  }

  isCurrentDetailRowInvalid(): boolean {
    const row = this.Details.at(this.currentDetailIndex);
    if (row) {
      const eggQuality = row.get('eggQuality')?.value;
      const cartonsCount = row.get('cartonsCount')?.value;
      return !eggQuality || cartonsCount === null || cartonsCount === undefined;
    }
    return false;
  }
  private loadCycles(farmId: number, originalCycle?: { id: number; name: string; barnId: number; barnName: string }) {
    if (originalCycle) this.cycleOptions = [originalCycle];
    this.lookupService.getActiveCycles(farmId).subscribe({
      next: data => {
        this.cycleOptions = data.map(cycle => ({
          id: cycle.id, name: cycle.cycleName, barnId: cycle.barnId, barnName: cycle.barnName,
        }));
        if (originalCycle && !this.cycleOptions.some(cycle => cycle.id === originalCycle.id)) {
          this.cycleOptions.unshift(originalCycle);
        }
      },
      error: () => { this.formError = 'تعذر تحميل دورات المزرعة.'; },
    });
  }

  getBarn(cycleId: number | null) {
    const cycle = this.cycleOptions.find(item => item.id === cycleId);
    this.roomOptions = cycle ? [{ id: cycle.barnId, name: cycle.barnName }] : [];
    this.form.get('barnId')?.setValue(cycle?.barnId ?? null);
  }
  private getById() {
    this.loading = true;
    this.eggProductionService.getProductionForEdit(this.recordId)
      .pipe(finalize(() => { this.loading = false; }))
      .subscribe({
        next: record => {
          if (!record.canEdit) {
            this.formError = 'يمكن تعديل آخر سجل إنتاج في الدورة فقط.';
            return;
          }
          this.farmId = record.farmId;
          this.loadCycles(record.farmId, {
            id: record.cycleId, name: record.cycleName, barnId: record.barnId, barnName: record.barnName,
          });
          this.form.patchValue({
            cycleId: record.cycleId,
            farmId: record.farmId,
            notes: record.notes,
            date: new Date(record.date.slice(0, 10) + 'T00:00:00'),
          });
          this.getBarn(record.cycleId);
          this.Details.clear();
          for (const detail of record.details) {
            this.Details.push(this.createDetailRow(detail.eggQuality, detail.cartonsCount));
          }
          if (!this.Details.length) this.Details.push(this.createDetailRow());
          this.currentDetailIndex = this.Details.length - 1;
          this.editReady = true;
        },
        error: error => { this.formError = error.error?.message || 'تعذر تحميل سجل إنتاج البيض.'; },
      });
  }
  save() {
    if (this.form.invalid || !this.Details.length || this.saving) return;
    if (this.editMode) {
      if (!this.editReady) return;
      this.formError = '';
      this.saving = true;
      const { cycleId, date, details, notes } = this.form.value;
      this.eggProductionService.updateProduction(this.recordId, {
        cycleId, date: formatDate(date, 'yyyy-MM-dd', 'en-US') + 'T00:00:00', details, notes,
      })
        .pipe(finalize(() => { this.saving = false; }))
        .subscribe({
          next: () => {
            this.successMesg = 'تم تعديل إنتاج البيض وتحديث المخزون.';
            this.showSuccessDialog = true;
          },
          error: error => { this.formError = error.error?.message || 'تعذر حفظ تعديل الإنتاج.'; },
        });
    } else {
      this.eggProductionService
        .setEggProudction(this.form.value)
        .subscribe((response: any) => {
          this.successMesg =
            'تم إضافة بيانات إنتاج البيض بنجاح، يمكنك المتابعة';
          this.showSuccessDialog = true;
        });
    }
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
  backToList() {
    this.router.navigate(['/warehouse/egg-production']);
  }
}
