import { Component, ViewChild, ElementRef, AfterViewChecked, Input, Output, EventEmitter } from '@angular/core';
import { Message } from 'src/app/core/models/interfaces/message.interface';

/**
 * ChatWindowComponent
 * Displays messages and handles message input
 */
@Component({
  selector: 'app-chat-window',
  templateUrl: './chat-window.component.html',
  styleUrls: ['./chat-window.component.css']
})
export class ChatWindowComponent implements AfterViewChecked {

  @ViewChild('chatBox', { static: false }) chatBox!: ElementRef;

  @Input() messages: Message[] = [];
  @Input() isTyping: boolean = false;

  @Output() messageSent = new EventEmitter<string>();

  inputText: string = '';

  ngAfterViewChecked(): void {
    this.scrollToBottom();
  }

  /**
   * Send message
   */
  send(): void {
    if (!this.inputText.trim()) return;

    this.messageSent.emit(this.inputText);
    this.inputText = '';
  }

  /**
   * Auto-scroll chat to bottom when new messages arrive
   */
  private scrollToBottom(): void {
    if (!this.chatBox) return;

    try {
      this.chatBox.nativeElement.scrollTop =
        this.chatBox.nativeElement.scrollHeight;
    } catch {}
  }
}
