import { Routes } from '@angular/router';
import { HomeComponent } from './features/home/home.component';
import { GalleryComponent } from './features/gallery/gallery.component';
import { AdminComponent } from './features/admin/admin.component';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'gallery', component: GalleryComponent },
  { path: 'gallery/:id', loadComponent: () =>
      import('./features/radio-detail/radio-detail.component')
        .then(m => m.RadioDetailComponent)
  },
  { path: 'login', loadComponent: () =>
      import('./features/login/login.component')
        .then(m => m.LoginComponent)
  },
  { path: 'admin', component: AdminComponent, canActivate: [authGuard] },
  { path: 'admin/new', loadComponent: () =>
      import('./features/admin/radio-form.component')
        .then(m => m.RadioFormComponent),
    canActivate: [authGuard]
  },
  { path: 'admin/edit/:id', loadComponent: () =>
      import('./features/admin/radio-form.component')
        .then(m => m.RadioFormComponent),
    canActivate: [authGuard]
  },
  { path: '**', redirectTo: '' }
];
