import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ProfileDashboardComponent } from './components/profile-dashboard/profile-dashboard.component';
import { OrderHistoryComponent } from './components/order-history/order-history.component';
import { AccountSettingsComponent } from './components/account-settings/account-settings.component';

const routes: Routes = [
  {
    path: '',
    component: ProfileDashboardComponent
  },
  {
    path: 'orders',
    component: OrderHistoryComponent
  },
  {
    path: 'settings',
    component: AccountSettingsComponent
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ProfileRoutingModule { }