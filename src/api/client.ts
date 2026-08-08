import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 45000, // LangGraph + Gemini might take a few seconds
});

export async function checkBackendHealth(): Promise<boolean> {
  try {
    const res = await apiClient.get('/');
    return res.status === 200;
  } catch (error) {
    return false;
  }
}
