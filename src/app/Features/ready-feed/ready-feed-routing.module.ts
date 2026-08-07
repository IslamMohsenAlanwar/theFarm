import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ReadyFeedComponent } from './ready-feed/ready-feed.component';

const routes: Routes = [
  {
    path: '',
    component: ReadyFeedComponent,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ReadyFeedRoutingModule {}