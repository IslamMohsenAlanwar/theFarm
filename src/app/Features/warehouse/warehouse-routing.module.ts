import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { IncomingStockComponent } from './incoming-stock/incoming-stock.component';
import { WarehouseComponent } from './warehouse/warehouse.component';
import { EggProductionFormComponent } from './egg-production-form/egg-production-form.component';
import { EggSalesComponent } from './egg-sales/egg-sales.component';
import { EggProductionComponent } from './egg-production/egg-production.component';
import { EggSalesFormComponent } from './egg-sales-form/egg-sales-form.component';
import { WarehouseListingComponent } from './warehouse-listing/warehouse-listing.component';
import { ChickenSalesComponent } from './chicken-sales/chicken-sales.component';
import { ChickenSalesFormComponent } from './chicken-sales-form/chicken-sales-form.component';
import { EggStockComponent } from './egg-stock/egg-stock.component';
import { OpeningBalanceComponent } from './opening-balance/opening-balance.component';
import { LitterSalesComponent } from './litter-sales/litter-sales.component';
import { LitterSalesFormComponent } from './litter-sales-form/litter-sales-form.component';
import { WarehouseMovementsComponent } from './warehouse-movements/warehouse-movements.component';

const routes: Routes = [
  { path: 'list', component: WarehouseListingComponent },
  { path: 'items-medicine', component: WarehouseComponent },
  {
    path: 'incoming',
    component: IncomingStockComponent,
  },
  {
    path: 'opening-balance',
    component: OpeningBalanceComponent,
  },
  {
  path: 'movements',
  component: WarehouseMovementsComponent,
},
  {
    path: 'egg-sales',
    component: EggSalesComponent,
  },
  {
    path: 'egg-sales/add',
    component: EggSalesFormComponent,
  },
  {
    path: 'egg-sales/edit/:id',
    component: EggSalesFormComponent,
  },
  {
    path: 'chicken-sales',
    component: ChickenSalesComponent,
  },
  {
    path: 'egg-stock',
    component: EggStockComponent,
  },
  {
    path: 'chicken-sales/add',
    component: ChickenSalesFormComponent,
  },
  {
    path: 'chicken-sales/edit/:id',
    component: ChickenSalesFormComponent,
  },
  {
    path: 'egg-production',
    component: EggProductionComponent,
  },
  {
    path: 'egg-production/add',
    component: EggProductionFormComponent,
  },
  {
    path: 'egg-production/edit/:id',
    component: EggProductionFormComponent,
  },
  {
    path: 'litter-sales',
    component: LitterSalesComponent,
  },
  {
    path: 'litter-sales/add',
    component: LitterSalesFormComponent,
  },
  {
    path: 'litter-sales/edit/:id',
    component: LitterSalesFormComponent,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class WarehouseRoutingModule { }
