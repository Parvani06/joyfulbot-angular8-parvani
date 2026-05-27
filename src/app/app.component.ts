import { Component } from '@angular/core';
import { AppStateService } from './core/state/app-state.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent {
  title = environment.appName;

  constructor(private appStateService: AppStateService) {
    this.appStateService.hydrateStateFromStorage();
  }
}
