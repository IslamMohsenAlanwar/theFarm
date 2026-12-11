import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { ListColumn } from 'src/app/Shared/Models/list-columns';
import { PageResult } from 'src/app/Shared/Models/page-result';
import { EggProductionService } from '../egg-production.service';
import { FormControl, FormGroup } from '@angular/forms';
import { LookupService } from 'src/app/Shared/Services/lookup.service';

@Component({
  selector: 'app-egg-production',
  templateUrl: './egg-production.component.html',
  styleUrl: './egg-production.component.scss'
})
export class EggProductionComponent {
  columns: ListColumn[] = [];
  pageResult: PageResult = { items: [] };
  selectedItem: any;
  showConfirmDeleteDialog: boolean = false;
  showSuccessDialog: boolean = false;
  showForm: boolean = false;
  editMode: boolean = false;
  successMesg: string = '';
  showWarnningDialog: boolean = false;
  searchMode: boolean = false;
  maxResultCount: number = 7;
  skipCount: number = 0;
  searchReset: boolean = false;
  form!: FormGroup;
  farmId: any;
  cycleOptions: { id: number; name: string }[] = [];
  constructor(
    private eggProductionService: EggProductionService,
    private router: Router,
    private lookupService: LookupService
  ) {}
  ngOnInit(): void {
    this.form = new FormGroup({
      cycleId: new FormControl(null),
    });
    this.farmId =Number( localStorage.getItem('farmId'))
    this.intializeListCoulmns();
  //  this.getPage();
    this.getDropdown()
  }
  intializeListCoulmns() {
    this.columns = [
      new ListColumn({
        field: 'chickAge',
        hide: false,
        header: 'عمر الفراخ',
      }),
      new ListColumn({
        field: 'cycleName',
        hide: false,
        header: 'الدورة',
      }),
      new ListColumn({
        field: 'eggQuality',
        hide: false,
        header: 'النوع',
      }),
        new ListColumn({
        field: 'cartonsCount',
        hide: false,
        header: 'العدد(طبق)',
      }),
      new ListColumn({
        field: 'day',
        hide: false,
        header: 'اليوم',
      }),
      new ListColumn({
        field: 'date',
        hide: false,
        header: 'التاريخ',
        isDate: true,
      }),
    ];
  }
  getDropdown() {
    this.lookupService
      .getActiveCycles(this.farmId)
      .subscribe((response: any) => {
        this.cycleOptions =
          response?.length > 0
            ? response.map((item: any) => {
                return { id: item.id, name: item.cycleName };
              })
            : [];
        if (this.cycleOptions.length > 0) {
          this.form
            .get('cycleId')
            ?.setValue(this.cycleOptions[this.cycleOptions.length - 1].id);
        }
        this.getPage();
      });
  }
  getPage() {
    const skipCount = this.skipCount;
    this.eggProductionService
      .getEggProudctionByFarm(this.farmId, this.maxResultCount, skipCount, this.form.value.cycleId)
      .subscribe((response: any) => {
        const groups = new Map<number, boolean>();
        this.pageResult.items = response.eggRecords.map((row: { recordId: number }) => {
          if (row.recordId == null) return row;
          if (!groups.has(row.recordId)) {
            groups.set(row.recordId, (skipCount + groups.size) % 2 === 0);
          }
          return { ...row, groupShaded: groups.get(row.recordId) };
        });
        this.pageResult.records=response.totalCount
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
    this.selectedItem = item;
    this.showConfirmDeleteDialog = true;
  }

  addNew() {
    this.router.navigate(['/warehouse/egg-production/add']);
  }
  edit(data: any) {
    if (data.item.canEdit) {
      this.router.navigate(['/warehouse/egg-production/edit', data.item.recordId]);
    }
  }
  close() {
    this.showForm = false;
    this.showConfirmDeleteDialog = false;
    this.showWarnningDialog = false;
  }
  backToList() {
    this.showForm = false;
    this.showSuccessDialog = false;
    this.getPage();
  }
  back() {
    this.showWarnningDialog = false;
  }
}
