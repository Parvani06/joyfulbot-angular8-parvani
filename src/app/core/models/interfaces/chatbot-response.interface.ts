import { IntentType } from './intent-type.enum';

export interface ChatbotResponse {
  intent: IntentType;
  text: string;
}
