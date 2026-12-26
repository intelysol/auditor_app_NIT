/**
 * MTIAAS Mock API Service Layer
 *
 * Integration-ready abstraction mirroring the future Laravel REST backend.
 * For this prototype, all operations persist locally in localStorage and
 * simulate async latency. No live production endpoints are called.
 */

import { INITIAL_STATE, DEMO_USERS } from '../data/mockData';
import { DemoUser, MtiaasState, UserRole } from '../types/mtiaas';

const STORAGE_KEY = 'mtiaas_prototype_state_v1';
const SESSION_KEY = 'mtiaas_prototype_session_v1';

const wait = (ms = 220) => new Promise((resolve) => setTimeout(resolve, ms));

export const storageService = {
  loadState(): MtiaasState {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredClone(INITIAL_STATE);
      return JSON.parse(raw) as MtiaasState;
    } catch {
      return structuredClone(INITIAL_STATE);
    }
  },
  saveState(state: MtiaasState): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors in restricted preview browsers
    }
  },
  resetState(): MtiaasState {
    const fresh = structuredClone(INITIAL_STATE);
    this.saveState(fresh);
    return fresh;
  },
};

export const authService = {
  getSession(): DemoUser | null {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      return raw ? (JSON.parse(raw) as DemoUser) : null;
    } catch {
      return null;
    }
  },
  async login(email: string, password: string): Promise<DemoUser> {
    await wait(320);
    const normalized = email.trim().toLowerCase();
    if (normalized === 'auditor@mtiaas.demo' && password === 'Demo@123') {
      const user = DEMO_USERS.auditor;
      localStorage.setItem(SESSION_KEY, JSON.stringify(user));
      return user;
    }
    if (normalized === 'institute@mtiaas.demo' && password === 'Demo@123') {
      const user = DEMO_USERS.institute;
      localStorage.setItem(SESSION_KEY, JSON.stringify(user));
      return user;
    }
    throw new Error('Invalid prototype credentials. Use auditor@mtiaas.demo or institute@mtiaas.demo with Demo@123.');
  },
  async loginAsRole(role: UserRole): Promise<DemoUser> {
    await wait(180);
    const user = DEMO_USERS[role];
    localStorage.setItem(SESSION_KEY, JSON.stringify(user));
    return user;
  },
  async requestPasswordReset(email: string): Promise<{ message: string }> {
    await wait(300);
    if (!email.includes('@')) {
      throw new Error('Enter a valid email address.');
    }
    return {
      message: `Prototype reset link prepared for ${email}. Proceed to the password reset screen to simulate setting a new password.`,
    };
  },
  async resetPassword(newPassword: string): Promise<void> {
    await wait(280);
    if (newPassword.length < 8) {
      throw new Error('Password must be at least 8 characters.');
    }
  },
  logout(): void {
    localStorage.removeItem(SESSION_KEY);
  },
};

/**
 * Simulated Laravel-ready domain service namespaces.
 * In production, replace each method body with authenticated fetch/axios calls
 * carrying the Laravel Sanctum bearer token.
 */
export const domainServices = {
  simulateUploadProgress: async (
    onProgress: (pct: number) => void,
    shouldFail = false
  ): Promise<void> => {
    const steps = [18, 42, 68, 86, 100];
    for (const step of steps) {
      await wait(160);
      if (shouldFail && step === 68) {
        throw new Error('Simulated network interruption during file upload. Retry when ready.');
      }
      onProgress(step);
    }
  },
  formatNow(): string {
    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`;
  },
};
