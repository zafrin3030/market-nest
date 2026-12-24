import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { MarketStateService } from '../services/market-state.service';
import { LangService } from '../services/lang.service';

export const authGuard: CanActivateFn = () => {
  const stateSvc = inject(MarketStateService);
  const langSvc = inject(LangService);
  const router = inject(Router);

  if (stateSvc.state().user) {
    return true;
  }
  stateSvc.openAuthModal('login');
  stateSvc.showToast(langSvc.t().toasts.signInToViewOrders);
  return router.createUrlTree(['/']);
};
