import { ENV } from 'varlock/env';
import { anthropicText } from '@tanstack/ai-anthropic';
import { openaiText } from '@tanstack/ai-openai';

const PROVIDER = ENV.AI_PROVIDER;

export function getAdapter() {
  switch (PROVIDER) {
    case 'openai':
      return openaiText('gpt-4o', {
        apiKey: ENV.OPENAI_API_KEY
      });
    case 'anthropic':
    default:
      return anthropicText('claude-sonnet-4', {
        apiKey: ENV.ANTHROPIC_API_KEY
      });
  }
}
