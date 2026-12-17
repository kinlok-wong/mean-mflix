import { TestBed } from '@angular/core/testing';
import { describe, it, expect, beforeEach } from 'vitest';

import { AuthStateService } from './auth-state.service';
import { AuthUser } from '../models/auth.model';

describe('AuthStateService', () => {
  let service: AuthStateService;

    const testUser: AuthUser = {
    _id: 'user-123',
    email: 'test@example.com',
    displayName: 'Test User',
    emailVerified: true,
    isActive: true,
    createdAt: '2026-12-17T00:00:00.000Z',
    updatedAt: '2026-12-17T00:00:00.000Z',
    };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [AuthStateService],
    });

    service = TestBed.inject(AuthStateService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should initially have no user', () => {
    expect(service.user()).toBeNull();
  });

  it('should initially report that the user is not authenticated', () => {
    expect(service.isAuthenticated()).toBe(false);
  });

  it('should update the current user when setUser is called', () => {
    service.setUser(testUser);

    expect(service.user()).toEqual(testUser);
  });

  it('should report authenticated after setting a user', () => {
    service.setUser(testUser);

    expect(service.isAuthenticated()).toBe(true);
  });

  it('should clear the current user when clearUser is called', () => {
    service.setUser(testUser);

    service.clearUser();

    expect(service.user()).toBeNull();
  });

  it('should report unauthenticated after clearing the user', () => {
    service.setUser(testUser);

    service.clearUser();

    expect(service.isAuthenticated()).toBe(false);
  });
});