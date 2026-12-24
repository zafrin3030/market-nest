import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { MarketStateService } from '../services/market-state.service';
import { LangService } from '../services/lang.service';

export const staffGuard: CanActivateFn = () => {
  const stateSvc = inject(MarketStateService);
  const langSvc = inject(LangService);
  const router = inject(Router);

  if (stateSvc.hasStaffRole()) {
    return true;
  }
  stateSvc.showToast(langSvc.t().toasts.workspaceRestricted);
  return router.createUrlTree(['/']);
};
