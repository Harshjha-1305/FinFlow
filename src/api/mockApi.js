// src/api/mockApi.js
import { DEFAULT_TRANSACTIONS } from '../data/transactions';

// Simulates network delay
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

export const mockApi = {
  async fetchTransactions() {
    await delay(800);
    // Simulate occasional slow network
    if (Math.random() < 0.1) await delay(600);
    try {
      const saved = localStorage.getItem('finflow_transactions');
      return saved ? JSON.parse(saved) : [...DEFAULT_TRANSACTIONS];
    } catch {
      return [...DEFAULT_TRANSACTIONS];
    }
  },

  async createTransaction(txn) {
    await delay(400);
    return { ...txn, id: Date.now() };
  },

  async updateTransaction(id, updates) {
    await delay(350);
    return { id, ...updates };
  },

  async deleteTransaction(id) {
    await delay(300);
    return { success: true, id };
  },
};