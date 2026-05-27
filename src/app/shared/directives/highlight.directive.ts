import { Directive, HostBinding, HostListener, Input } from '@angular/core';

@Directive({
  selector: '[appHighlight]'
})
export class HighlightDirective {

  @Input('appHighlight') isHighlighted: boolean = false;

  private isHovered: boolean = false;

  @HostBinding('class.enrolled-highlight')
  get highlightClass(): boolean {
    return this.isHighlighted;
  }

  @HostBinding('class.enrolled-highlight-hover')
  get hoverClass(): boolean {
    return this.isHighlighted && this.isHovered;
  }

  @HostListener('mouseenter')
  onMouseEnter(): void {
    this.isHovered = true;
  }

  @HostListener('mouseleave')
  onMouseLeave(): void {
    this.isHovered = false;
  }
}
