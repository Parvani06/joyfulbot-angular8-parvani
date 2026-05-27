import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from './core/guards/auth.guard';

const routes: Routes = [
  {
    path: '',
    redirectTo: 'dashboard',
    pathMatch: 'full'
  },

  {
    path: 'dashboard',
    canActivate: [AuthGuard],
    loadChildren: () =>
      import('./features/dashboard/dashboard.module').then(m => m.DashboardModule)
  },

  {
    path: 'courses',
    canActivate: [AuthGuard],
    loadChildren: () =>
      import('./features/courses/courses.module').then(m => m.CoursesModule)
  },

  {
    path: 'auth',
    loadChildren: () =>
      import('./features/auth/auth.module').then(m => m.AuthModule)
  },

  {
    path: 'chat',
    canActivate: [AuthGuard],
    loadChildren: () =>
      import('./features/chat/chat.module').then(m => m.ChatModule)
  },

  {
    path: '**',
    loadChildren: () =>
      import('./layout/not-found/not-found.module').then(m => m.NotFoundModule)
  }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule {}
