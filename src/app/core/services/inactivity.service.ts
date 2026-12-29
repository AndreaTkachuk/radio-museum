import { Injectable, PLATFORM_ID, effect, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Router } from '@angular/router';
import { Subscription, fromEvent, merge } from 'rxjs';
import { throttleTime } from 'rxjs/operators';

import { AuthService } from './auth.service';

const INACTIVITY_LIMIT_MS = 15 * 60 * 1000;
const STORAGE_KEY = 'adminLastActivity';

/**
 * Signs the admin out after 15 minutes without any activity
 */
@Injectable({
  providedIn: 'root'
})
export class InactivityService {

  private authService = inject(AuthService);
  private router = inject(Router);
  private isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  private timer: ReturnType<typeof setTimeout> | null = null;
  private activitySub: Subscription | null = null;

  constructor() {
    if (!this.isBrowser) {
      return;
    }

    effect(() => {
      if (!this.authService.isAuthenticated()) {
        this.stop();
        return;
      }

      const last = localStorage.getItem(STORAGE_KEY);

      // The tab was closed for longer than the limit
      if (last && Date.now() - Number(last) > INACTIVITY_LIMIT_MS) {
        this.doLogout();
        return;
      }

      this.start();
    });
  }

  private start(): void {
    if (this.activitySub) {
      return;
    }

    localStorage.setItem(STORAGE_KEY, Date.now().toString());
    this.resetTimer();

    this.activitySub = merge(
      fromEvent(document, 'mousemove'),
      fromEvent(document, 'mousedown'),
      fromEvent(document, 'keydown'),
      fromEvent(document, 'scroll'),
      fromEvent(document, 'touchstart')
    )
      .pipe(throttleTime(1000))
      .subscribe(() => {
        localStorage.setItem(STORAGE_KEY, Date.now().toString());
        this.resetTimer();
      });
  }

  private stop(): void {
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }

    this.activitySub?.unsubscribe();
    this.activitySub = null;
  }

  private resetTimer(): void {
    if (this.timer) {
      clearTimeout(this.timer);
    }

    this.timer = setTimeout(() => this.doLogout(), INACTIVITY_LIMIT_MS);
  }

  private async doLogout(): Promise<void> {
    this.stop();
    localStorage.removeItem(STORAGE_KEY);
    await this.authService.logout();
    await this.router.navigate(['/login']);
  }
}
