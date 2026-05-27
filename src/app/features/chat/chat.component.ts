import { Component, OnInit } from '@angular/core';
import { ChatbotEngineService } from 'src/app/core/services/chatbot-engine.service';
import { Message } from 'src/app/core/models/interfaces/message.interface';

/**
 * ChatComponent (Smart/Container Component)
 * Manages chat message flow and delegates bot logic to ChatbotEngineService.
 */
@Component({
  selector: 'app-chat',
  templateUrl: './chat.component.html',
  styleUrls: ['./chat.component.css']
})
export class ChatComponent implements OnInit {

  messages: Message[] = [];
  isTyping: boolean = false;

  constructor(private chatbotEngineService: ChatbotEngineService) { }

  ngOnInit() {
    this.initializeChat();
  }

  private initializeChat(): void {
    this.messages = [
      {
        sender: 'bot',
        text: this.chatbotEngineService.processMessage('hello').text,
        timestamp: new Date()
      }
    ];
  }

  onMessageSent(messageText: string): void {
    this.messages = [
      ...this.messages,
      {
        sender: 'user',
        text: messageText,
        timestamp: new Date()
      }
    ];

    this.isTyping = true;

    setTimeout(() => {
      const response = this.chatbotEngineService.processMessage(messageText);

      this.isTyping = false;
      this.messages = [
        ...this.messages,
        {
          sender: 'bot',
          text: response.text,
          timestamp: new Date()
        }
      ];
    }, this.getTypingDelay());
  }

  private getTypingDelay(): number {
    return 500 + Math.floor(Math.random() * 301);
  }
}
