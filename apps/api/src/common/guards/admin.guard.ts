import { CanActivate, Injectable } from '@nestjs/common';

@Injectable()
export class AdminGuard implements CanActivate {
  canActivate(): boolean {
    // Phase 2 placeholder: wire real admin JWT/session checks in the auth stage.
    return true;
  }
}
