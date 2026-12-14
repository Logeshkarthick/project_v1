import { ConfigCreateRequestDTO, DateFormatDTO, TimeFormatDTO } from "../types/config";

// Mock service - replace with actual API calls
export const settingsService = {
  async getConfig(): Promise<ConfigCreateRequestDTO> {
    // Replace with actual API call
    const response = await fetch('/api/config');
    if (!response.ok) throw new Error('Failed to fetch config');
    return response.json();
  },

  async createAll(config: ConfigCreateRequestDTO): Promise<ConfigCreateRequestDTO> {
    const response = await fetch('/api/config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(config),
    });
    if (!response.ok) throw new Error('Failed to create config');
    return response.json();
  },

  async updateAll(config: ConfigCreateRequestDTO): Promise<ConfigCreateRequestDTO> {
    const response = await fetch('/api/config', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(config),
    });
    if (!response.ok) throw new Error('Failed to update config');
    return response.json();
  },

  async getDateFormats(): Promise<DateFormatDTO[]> {
    const response = await fetch('/api/date-formats');
    if (!response.ok) throw new Error('Failed to fetch date formats');
    return response.json();
  },

  async getTimeFormats(): Promise<TimeFormatDTO[]> {
    const response = await fetch('/api/time-formats');
    if (!response.ok) throw new Error('Failed to fetch time formats');
    return response.json();
  },
};