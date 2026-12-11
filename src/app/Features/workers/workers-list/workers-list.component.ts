import { Component } from '@angular/core';
import { WorkersService } from '../workers.service';
import { Router } from '@angular/router';
import { ListColumn } from 'src/app/Shared/Models/list-columns';
import { PageResult } from 'src/app/Shared/Models/page-result';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { finalize } from 'rxjs';

@Component({
  selector: 'app-workers-list',
  templateUrl: './workers-list.component.html',
  styleUrl: './workers-list.component.scss',
})
export class WorkersListComponent {
  columns: ListColumn[] = [];
  pageResult: PageResult = { items: [] };
  selectedTrader: any;

  showConfirmDeleteDialog: boolean = false;
  showSuccessDialog: boolean = false;
  showForm: boolean = false;
  editMode: boolean = false;
  successMesg: string = '';
  salaryError = '';
  payingSalary = false;
  form!: FormGroup;
  searchMode: boolean = false;
  maxResultCount: number = 7;
  skipCount: number = 0;
  searchReset: boolean = false;
  customActionMenu: {
    label: string;
    icon?: string;
    img?: string;
    visible:boolean,
    command: (entity: any) => void;
  }[] = [
    {
      label: 'تعديل',
      img: 'assets/images/edit.svg',
      command: (item: any) => this.edit(item),
      visible:true
    },
    {
      label: 'الأجازات',
      icon: 'pi pi-calendar-times text-[#8B5CF6]',
      command: (item: any) => this.vacations(item),
      visible:true
    },
    {
      label: 'السُّلف',
      icon: 'pi pi-money-bill text-[#3B82F6]',
      command: (item: any) => this.advances(item),
      visible:true
    },
    {
      label: 'الراتب',
      icon: 'pi pi-credit-card text-teal-600',
      command: (item: any) => this.setSalary(item),
      visible:true
    },
    {
      label: 'جزاءات',
      icon: 'pi pi-minus-circle text-red-600',
      command: (item: any) => this.router.navigate(['/workers/deductions', item.id]),
      visible: true
    },
  ];
  constructor(private workersService: WorkersService, private router: Router) {}

  ngOnInit(): void {
    this.intializeListCoulmns();
    this.getPage();
    this.createForm();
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
        field: 'name',
        hide: false,
        header: 'الأسم',
      }),
      new ListColumn({
        field: 'phone',
        hide: false,
        header: 'رقم الموبايل',
      }),
      new ListColumn({
        field: 'role',
        hide: false,
        header: 'الدور الوظيفي',
      }),
      new ListColumn({
        field: 'salary',
        hide: false,
        header: 'المرتب',
      }),
      new ListColumn({
        field: 'vacationDays',
        hide: false,
        header: 'رصيد الأجازات',
      }),
      new ListColumn({
        field: 'cumulativeAdvance',
        hide: false,
        header: 'إجمالي السُّلف',
      }),
      new ListColumn({
        field: 'finalScore',
        hide: false,
        header: 'التقييم',
      }),
    ];
  }
  createForm() {
    this.form = new FormGroup({
      id: new FormControl(0),
      workerId: new FormControl(null, Validators.required),
      month: new FormControl(null, Validators.required),
      year: new FormControl(null, Validators.required),
    });
  }
  getPage() {
    this.workersService.getAllWorkers(this.maxResultCount,this.skipCount).subscribe((response: any) => {
      if (response.workers.length > 0) {
        response.workers.forEach((element: any) => {
          element.role =
            element.role == 'FarmManager'
              ? 'مدير المزرعة'
              : element.role == 'BarnManager'
              ? 'مدير العنبر'
              : 'عامل العنبر';
          this.pageResult.items = response.workers;
          this.pageResult.records=response.totalCount
        });
      }
    });
  }

  onPageChanged(event: any) {
    this.maxResultCount= event.rows;
    this.skipCount= event.first;
    this.getPage();
  }

  resetSearch() {
    this.searchReset = true;
    this.searchMode = false;
    this.skipCount= 0;
    this.getPage();
  }

  delete(item: any) {
    this.selectedTrader = item;
    this.showConfirmDeleteDialog = true;
  }

  submitDelete() {
    // this.workersService
    //   .delete(this.selectedTrader.id)
    //   .subscribe(() => {
    //     this.successMesg = 'تم حذف التاجر بنجاح، يمكنك المتابعة';
    //     this.showSuccessDialog = true;
    //     this.showConfirmDeleteDialog = false;
    //   });
  }

  addNew() {
    this.router.navigate(['/workers/create']);
  }

  edit(item: any) {
    this.router.navigate(['/workers/update/' + item.id]);
  }
  advances(item: any) {
    this.router.navigate(['/workers/advances/' + item.id]);
  }
  vacations(item: any) {
    this.router.navigate(['/workers/vacations/' + item.id]);
  }
  setSalary(item: any) {
    this.salaryError = '';
    this.form.reset();
    this.form.get('workerId')?.setValue(item.id);
    this.showForm = true;
  }
  saveSalary() {
    if (this.form.invalid || this.payingSalary) return;
    this.salaryError = '';
    this.payingSalary = true;
    this.workersService
      .createSalary(this.form.value)
      .pipe(finalize(() => { this.payingSalary = false; }))
      .subscribe({
        next: ({ netSalary, totalDeductions }) => {
          this.successMesg = `تم صرف الراتب. الجزاءات: ${totalDeductions ?? 0} جنيه. الصافي: ${netSalary} جنيه.`;
          this.showForm = false;
          this.showSuccessDialog = true;
        },
        error: error => {
          this.salaryError = typeof error.error === 'string' && error.status === 400
            ? error.error
            : 'تعذر صرف الراتب.';
        },
      });
  }
  close() {
    this.showForm = false;
    this.showConfirmDeleteDialog = false;
  }

  backToList() {
    this.showForm = false;
    this.showSuccessDialog = false;
    this.getPage();
  }
}
