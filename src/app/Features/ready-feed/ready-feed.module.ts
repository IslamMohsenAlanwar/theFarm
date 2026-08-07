import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ReadyFeedRoutingModule } from './ready-feed-routing.module';
import { ReadyFeedComponent } from './ready-feed/ready-feed.component';
import { SharedModule } from 'src/app/Shared/shared.module';
import { DialogModule } from 'primeng/dialog';
import { ReactiveFormsModule } from '@angular/forms';

@NgModule({
  declarations: [ReadyFeedComponent],
  imports: [
    CommonModule,
    ReadyFeedRoutingModule,
    SharedModule,
    DialogModule,
    ReactiveFormsModule,
  ],
})
export class ReadyFeedModule {}