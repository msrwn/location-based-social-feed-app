Product: Location-Based Social Feed
Platform: React Native (iOS & Android)
Related PRD: PRD.md
Implementation Plan: IMPLEMENTATION_PLAN.md
Author: ThaiTan Tran
Status: Approved (Challenge Project)

1. 🎯 Purpose

This document describes the technical design and implementation approach for the Location-Based Social Feed product defined in the PRD.
It focuses on architecture, data flow, technology choices, and tradeoffs to ensure the solution is scalable, performant, and maintainable.

2. 🏗 Architecture Overview

The application follows a feature-based modular architecture with unidirectional data flow.

High-Level Diagram
UI (Screens & Components)
        ↓
State Management (Zustand)
        ↓
Domain Logic
        ↓
Data Layer (API / Services)


Each layer has a single responsibility and communicates through well-defined interfaces.

3. 🧠 Design Principles

Separation of concerns

Predictable state transitions

Minimal global state

Performance-aware UI updates

Platform-agnostic business logic

4. 📁 Project Structure
src/
 ├─ features/
 │   ├─ auth/
 │   │   ├─ LoginScreen.tsx
 │   │   ├─ SignupScreen.tsx
 │   │   ├─ authStore.ts
 │   │   └─ authService.ts
 │   ├─ profile/
 │   │   ├─ ProfileScreen.tsx
 │   │   └─ profileStyles.ts
 │   ├─ feed/
 │   │   ├─ FeedScreen.tsx
 │   │   ├─ feedStore.ts
 │   │   └─ feedService.ts
 │   ├─ map/
 │   ├─ post/
 │   └─ permissions/
 ├─ components/
 ├─ navigation/
 ├─ services/
 │   ├─ api.ts
 │   └─ secureStorage.ts
 ├─ store/
 ├─ hooks/
 ├─ utils/
 └─ theme/


Rationale:
Feature encapsulation reduces cross-dependencies and improves maintainability.

5. 🔄 State Management Design
5.1 Tooling

Zustand for global state

Local component state for UI-only concerns

5.2 State Domains

Authentication state (user, tokens, auth status)

Location permissions

User location

Feed data & pagination

Post creation lifecycle

Error & loading states

5.3 Auth State Structure

```typescript
interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isRestoringSession: boolean; // true during app launch session check
  error: AuthError | null;
}
```

5.4 State Rules

No UI logic inside stores

Async operations handled inside actions

Derived state computed at selector level

Auth tokens never stored in plain state (use secure storage)

6. 🔁 Data Flow
Example: Fetch Nearby Feed

UI dispatches fetchFeed(location)

Store sets loading = true

Service layer calls API

Response normalized and stored

Store emits updated state

UI re-renders subscribed components only

This ensures predictable updates and easier debugging.

7. 🌐 API & Networking Design
7.1 API Layer

Centralized API client with auth interceptor

Typed request/response models

Environment-based base URLs

Automatic token injection in headers

7.2 Authentication Flow

Login/Signup returns access + refresh tokens

Access token attached to all authenticated requests

On 401, attempt token refresh automatically

On refresh failure, redirect to login

7.3 Session Restoration

On app launch:
1. Check secure storage for existing tokens
2. If tokens exist, validate with `/auth/me`
3. If valid, restore user session
4. If invalid/expired, attempt token refresh
5. If refresh fails, clear storage and show login

7.4 Token Management

```typescript
// API Interceptor pseudo-code
api.interceptors.request.use(config => {
  const token = await secureStorage.getAccessToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
```

7.5 Error Strategy

Errors are mapped to:

NetworkError

AuthError (401, 403)

ServerError

ClientError

UI displays user-friendly messages based on error type.

8. 📍 Location Services Design
Permissions

Requested on first app launch

Abstracted behind permission service

Platform-specific logic isolated

Location Updates

One-time location fetch for feed

Avoid continuous tracking

Precision limited for performance

9. 🗺 Map Design

Map view isolated from feed state

Marker data passed via memoized props

Marker interaction triggers navigation, not state mutation

10. ⚡ Performance Considerations
UI

FlatList virtualization

Stable key extraction

Memoized components

State

Selective subscriptions

Avoid deep object mutation

Async

Request cancellation support

Debounced fetches

11. 🧪 Error & Edge Case Handling

Handled cases include:

Location permission denied

Empty feed

Network timeout

Partial API failure

Invalid login credentials

Expired tokens during session

Signup with existing email

Weak password rejection

Each case has a defined UI response.

12. 🔐 Security Design

JWT tokens stored in secure storage (Keychain/Keystore)

No sensitive data in AsyncStorage or plain state

Access tokens short-lived (15 min)

Refresh tokens long-lived (7 days)

Automatic logout on refresh token expiry

Defensive parsing of API responses

Permission-based feature access

Protected navigation routes

13. 🧭 Navigation Design
Navigation Structure

```
RootNavigator
 ├─ AuthStack (unauthenticated)
 │   ├─ Login
 │   └─ Signup
 └─ MainStack (authenticated)
     ├─ TabNavigator
     │   ├─ Feed (tab)
     │   ├─ Map (tab)
     │   └─ Profile (tab)
     ├─ Post detail (stack)
     └─ Create post (modal)
```

Navigation logic is isolated in the navigation/ module.

Auth state determines which stack is rendered.

Profile tab provides access to user info and logout.

14. 🧪 Testing Strategy

14.1 Testing Philosophy

Tests are written **alongside implementation**, not after. Each feature/module should have corresponding tests before being considered complete.

14.2 Test Structure

```
src/
 ├─ features/
 │   ├─ auth/
 │   │   ├─ __tests__/
 │   │   │   ├─ authStore.test.ts
 │   │   │   ├─ authService.test.ts
 │   │   │   └─ validation.test.ts
 │   ├─ feed/
 │   │   ├─ __tests__/
 │   │   │   ├─ feedStore.test.ts
 │   │   │   └─ feedService.test.ts
 │   └─ ...
 ├─ utils/
 │   └─ __tests__/
 │       └─ distance.test.ts
```

14.3 What to Test (Priority Order)

| Priority | Area | Examples |
|----------|------|----------|
| 🔴 High | Store logic | State transitions, actions, selectors |
| 🔴 High | Auth flows | Login, logout, token refresh, session restore |
| 🔴 High | Form validation | Email format, password strength, required fields |
| 🟡 Medium | API services | Request/response mapping, error handling |
| 🟡 Medium | Utility functions | Distance calculation, date formatting |
| 🟢 Low | Components | Only complex interactive components |

14.4 Testing Tools

- **Jest** - Test runner and assertions
- **React Native Testing Library** - Component testing
- **MSW (Mock Service Worker)** - API mocking

14.5 Test Examples

**Store Test (authStore.test.ts)**
```typescript
describe('authStore', () => {
  it('should set isAuthenticated to true after successful login', async () => {
    const { login } = useAuthStore.getState();
    await login({ email: 'test@example.com', password: 'password123' });
    
    expect(useAuthStore.getState().isAuthenticated).toBe(true);
    expect(useAuthStore.getState().user).not.toBeNull();
  });

  it('should clear user and tokens on logout', async () => {
    const { logout } = useAuthStore.getState();
    await logout();
    
    expect(useAuthStore.getState().isAuthenticated).toBe(false);
    expect(useAuthStore.getState().user).toBeNull();
  });
});
```

**Validation Test (validation.test.ts)**
```typescript
describe('validateEmail', () => {
  it('should return error for invalid email format', () => {
    expect(validateEmail('invalid')).toBe('Invalid email format');
    expect(validateEmail('test@')).toBe('Invalid email format');
  });

  it('should return null for valid email', () => {
    expect(validateEmail('user@example.com')).toBeNull();
  });
});

describe('validatePassword', () => {
  it('should require minimum 8 characters', () => {
    expect(validatePassword('short')).toBe('Password must be at least 8 characters');
  });
});
```

14.6 When to Write Tests

| Milestone | Testing Focus |
|-----------|---------------|
| M1: Setup | Test infrastructure setup, sample test |
| M2: Auth | Auth store, validation, auth service |
| M3: Feed & Map | Feed store, feed service, location utils |
| M4: Post Creation | Post store, post service, optimistic UI logic |
| M5: Optimization | Performance regression tests |
| M6: Polish | Full test coverage review |

14.7 Coverage Goals

- **Stores**: 90%+ coverage
- **Services**: 80%+ coverage
- **Utilities**: 100% coverage
- **Components**: Critical paths only

14.8 Testing Approach

Mock external services (API, secure storage, location)

Deterministic state testing

Avoid snapshot overuse

Test auth state transitions

Test error scenarios explicitly

15. 🚀 CI/CD Readiness

The project supports:

Environment-based builds

Linting and formatting

Automated test execution

Beta distribution pipelines

16. ⚖️ Tradeoffs & Alternatives
Zustand vs Redux

Chosen for simplicity and performance while retaining scalability.

Mock API vs Real Backend

Mock API used to reduce backend complexity and focus on mobile architecture.

17. 📈 Scalability Strategy

Future scaling includes:

Feature-level code splitting

Offline caching layer

Real-time updates via WebSockets

Analytics-driven optimization

18. 📋 Acceptance Criteria Mapping
PRD Requirement	Design Coverage
Location-based feed	Sections 6–9
Performance	Section 10
Error handling	Section 11
Cross-platform	Entire design
19. 📌 Risks & Mitigations
Risk	Mitigation
Large feed data	Pagination & memoization
Permission denial	Fallback UI
API instability	Retry logic
20. 🧾 Conclusion

This technical design provides a robust foundation that aligns with the PRD while maintaining flexibility for future growth.
The design emphasizes clarity, predictability, and real-world mobile constraints.