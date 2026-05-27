import { Component, Input } from '@angular/core';

/**
 * LoadingSpinnerComponent
 * Reusable loading indicator component
 * Can be displayed during async operations
 */
@Component({
  selector: 'app-loading-spinner',
  templateUrl: './loading-spinner.component.html',
  styleUrls: ['./loading-spinner.component.css']
})
export class LoadingSpinnerComponent {
  
  @Input() message: string = 'Loading...';

  constructor() { }
}
