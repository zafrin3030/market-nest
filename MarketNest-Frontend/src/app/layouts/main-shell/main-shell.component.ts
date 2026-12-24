import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { HeaderComponent } from '../header/header.component';
import { FooterComponent } from '../footer/footer.component';
import { ProductModalComponent } from '../../shared/components/modals/product-modal.component';
import { CartDrawerComponent } from '../../shared/components/modals/cart-drawer.component';
import { AuthApplyModalComponent } from '../../shared/components/modals/auth-apply-modal.component';
import { CustomerProfileModalComponent } from '../../shared/components/modals/customer-profile-modal.component';
import { ToastComponent } from '../../shared/components/toast/toast.component';

@Component({
  selector: 'app-main-shell',
  standalone: true,
  imports: [
    RouterOutlet,
    HeaderComponent,
    FooterComponent,
    ProductModalComponent,
    CartDrawerComponent,
    AuthApplyModalComponent,
    CustomerProfileModalComponent,
    ToastComponent,
  ],
  template: `
    <div class="min-h-screen flex flex-col bg-palladian text-abyssal overflow-x-clip">
      <app-header />
      <div class="flex-1">
        <router-outlet />
      </div>
      <app-footer />

      <app-product-modal />
      <app-cart-drawer />
      <app-auth-apply-modal />
      <app-customer-profile-modal />
      <app-toast />
    </div>
  `,
})
export class MainShellComponent {}
