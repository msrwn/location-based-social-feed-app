1️⃣ User Signup
sequenceDiagram
    participant U as User
    participant UI as Signup Screen
    participant V as Validator
    participant S as Auth Store
    participant API as API Service
    participant SS as Secure Storage
    participant N as Navigation

    U->>UI: Enter email, password, username
    UI->>V: Validate inputs
    alt Validation fails
        V-->>UI: Show field errors
    else Validation passes
        UI->>S: signup(credentials)
        S->>API: POST /auth/signup
        alt Success
            API-->>S: User + tokens
            S->>SS: Store tokens securely
            S-->>N: Navigate to MainStack
        else Error (email exists)
            API-->>S: Error response
            S-->>UI: Show error message
        end
    end

2️⃣ User Login
sequenceDiagram
    participant U as User
    participant UI as Login Screen
    participant S as Auth Store
    participant API as API Service
    participant SS as Secure Storage
    participant N as Navigation

    U->>UI: Enter email, password
    UI->>S: login(credentials)
    S->>API: POST /auth/login
    alt Success
        API-->>S: User + tokens
        S->>SS: Store tokens securely
        S-->>N: Navigate to MainStack
    else Invalid credentials
        API-->>S: 401 Error
        S-->>UI: Show error message
    end

3️⃣ Session Restoration (App Launch)
sequenceDiagram
    participant A as App
    participant S as Auth Store
    participant SS as Secure Storage
    participant API as API Service
    participant N as Navigation

    A->>S: restoreSession()
    S->>SS: Get stored tokens
    alt No tokens found
        SS-->>S: null
        S-->>N: Show AuthStack (Login)
    else Tokens exist
        SS-->>S: tokens
        S->>API: GET /auth/me
        alt Valid session
            API-->>S: User data
            S-->>N: Show MainStack
        else Token expired
            API-->>S: 401 Error
            S->>API: POST /auth/refresh
            alt Refresh success
                API-->>S: New tokens
                S->>SS: Update tokens
                S-->>N: Show MainStack
            else Refresh failed
                API-->>S: 401 Error
                S->>SS: Clear tokens
                S-->>N: Show AuthStack (Login)
            end
        end
    end

4️⃣ App Launch & Location Permission
sequenceDiagram
    participant U as User
    participant A as App
    participant P as Permission Service
    participant OS as OS

    U->>A: Launch App
    A->>P: Check location permission
    P->>OS: Request permission
    OS-->>P: Permission result
    P-->>A: Permission status
    A-->>U: Render appropriate UI

5️⃣ Load Nearby Feed
sequenceDiagram
    participant U as User
    participant UI as Feed Screen
    participant S as Feed Store
    participant API as API Service
    participant B as Backend

    U->>UI: Open Feed
    UI->>S: fetchNearbyPosts()
    S->>API: GET /posts/nearby
    API->>B: HTTP request
    B-->>API: Posts response
    API-->>S: Normalized data
    S-->>UI: Updated state

6️⃣ Create Post (Optimistic UI)
sequenceDiagram
    participant U as User
    participant UI as Create Post Screen
    participant S as Post Store
    participant API as API Service
    participant B as Backend

    U->>UI: Submit post
    UI->>S: createPost()
    S-->>UI: Optimistic update
    S->>API: POST /posts
    API->>B: HTTP request
    alt Success
        B-->>API: 201 Created
        API-->>S: Confirm post
    else Failure
        B-->>API: Error
        API-->>S: Rollback optimistic update
    end

7️⃣ Open Post from Map Marker
sequenceDiagram
    participant U as User
    participant M as Map View
    participant N as Navigation
    participant UI as Post Detail
    participant API as API Service

    U->>M: Tap marker
    M->>N: Navigate to detail
    N->>UI: Load screen
    UI->>API: GET /posts/{id}
    API-->>UI: Post detail

8️⃣ Logout from Profile
sequenceDiagram
    participant U as User
    participant UI as Profile Screen
    participant S as Auth Store
    participant SS as Secure Storage
    participant API as API Service
    participant N as Navigation

    U->>UI: Tap logout
    UI->>UI: Show confirmation dialog
    U->>UI: Confirm logout
    UI->>S: logout()
    S->>API: POST /auth/logout
    S->>SS: Clear tokens
    SS-->>S: Tokens cleared
    S-->>N: Reset to AuthStack
    N-->>U: Show Login screen