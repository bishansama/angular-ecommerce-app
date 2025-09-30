import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';

import { ProfileRoutingModule } from './profile-routing.module';
import { ProfileDashboardComponent } from './components/profile-dashboard/profile-dashboard.component';
import { OrderHistoryComponent } from './components/order-history/order-history.component';
import { AccountSettingsComponent } from './components/account-settings/account-settings.component';

@NgModule({
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    ProfileRoutingModule,
    ProfileDashboardComponent,
    OrderHistoryComponent,
    AccountSettingsComponent
  ]
})
export class ProfileModule { }