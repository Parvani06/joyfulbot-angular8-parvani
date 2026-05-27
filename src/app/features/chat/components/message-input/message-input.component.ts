import { Component, EventEmitter, Output } from '@angular/core';

/**
 * MessageInputComponent (Presentational/Dumb Component)
 * Handles message input and emits message when sent
 * Does NOT contain business logic
 */
@Component({
  selector: 'app-message-input',
  templateUrl: './message-input.component.html',
  styleUrls: ['./message-input.component.css']
})
export class MessageInputComponent {

  text: string = '';

  /**
   * Emit message text when user sends it
   */
  @Output() messageSent = new EventEmitter<string>();

  /**
   * Send message and clear input
   */
  sendMessage() {
    if (!this.text.trim()) return;

    this.messageSent.emit(this.text);
    this.text = '';
  }

  /**
   * Handle Enter key press
   */
  onKeyPress(event: KeyboardEvent) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.sendMessage();
    }
  }
}