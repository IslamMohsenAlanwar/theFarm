import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { finalize } from 'rxjs';
import { ListColumn } from 'src/app/Shared/Models/list-columns';
import { PageResult } from 'src/app/Shared/Models/page-result';
import { WorkersService } from '../workers.service';

@Component({
  selector: 'app-worker-deductions',
  templateUrl: './deductions.component.html',
})
export class DeductionsComponent implements OnInit {
  readonly types = [
    { id: 1, name: 'غياب' },
    { id: 2, name: 'جزاء' },
  ];
  readonly columns = [
    new ListColumn({ field: 'typeName', header: 'النوع' }),
    new ListColumn({ field: 'date', header: 'التاريخ' }),
    new ListColumn({ field: 'period', header: 'شهر الخصم' }),
    new ListColumn({ field: 'amount', header: 'قيمة الخصم (جنيه)' }),
    new ListColumn({ field: 'status', header: 'الحالة' }),
    new ListColumn({ field: 'notes', header: 'ملاحظات' }),
  ];
  readonly form = new FormGroup({
    type: new FormControl(1, { nonNullable: true, validators: Validators.required }),
    date: new FormControl('', { nonNullable: true, validators: Validators.required }),
    month: new FormControl(0, { nonNullable: true, validators: [Validators.required, Validators.min(1), Validators.max(12)] }),
    year: new FormControl(0, { nonNullable: true, validators: [Validators.required, Validators.min(1), Validators.max(9999)] }),
    amount: new FormControl(0, { nonNullable: true, validators: [Validators.required, Validators.min(0.01)] }),
    notes: new FormControl('', { nonNullable: true, validators: Validators.maxLength(500) }),
  });

  workerId = 0;
  workerName = '';
  pageResult: PageResult = { items: [], records: 0 };
  pageSize = 7;
  skipCount = 0;
  showForm = false;
  saving = false;
  loadError = '';
  saveError = '';
  saved = false;

  constructor(private route: ActivatedRoute, private workersService: WorkersService) {}

  ngOnInit(): void {
    this.workerId = Number(this.route.snapshot.paramMap.get('id'));
    this.loadPage();
  }

  openForm(): void {
    const date = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo' }).format(new Date());
    const [year, month] = date.split('-').map(Number);
    this.form.reset({ date, month, year });
    this.saveError = '';
    this.saved = false;
    this.showForm = true;
  }

  loadPage(): void {
    this.loadError = '';
    this.workersService.getDeductions(this.workerId, this.skipCount, this.pageSize).subscribe({
      next: response => {
        this.workerName = response.workerName;
        this.pageResult = {
          records: response.totalCount,
          items: response.items.map(item => ({
            ...item,
            typeName: item.type === 3 ? 'خصم' : this.types.find(type => type.id === item.type)?.name,
            period: `${item.month}/${item.year}`,
            status: item.applied ? 'اتخصم من المرتب' : 'في انتظار الصرف',
          })),
        };
      },
      error: () => { this.loadError = 'تعذر تحميل جزاءات الموظف.'; },
    });
  }

  save(): void {
    if (this.form.invalid || this.saving) return;
    this.saveError = '';
    this.saving = true;
    this.workersService.createDeduction(this.workerId, this.form.getRawValue())
      .pipe(finalize(() => { this.saving = false; }))
      .subscribe({
        next: () => {
          this.saved = true;
          this.showForm = false;
          this.skipCount = 0;
          this.loadPage();
        },
        error: error => { this.saveError = error.error?.message || 'تعذر حفظ الجزاء.'; },
      });
  }
}
