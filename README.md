# JoyfulBot – Student Course Management Portal

## Overview

JoyfulBot is a professional Angular 8-based Student Course Management Portal built using enterprise-grade architecture and Angular best practices.

The application allows students to:

- Login/Register
- Browse available courses
- Enroll/Unenroll in courses
- View enrolled courses on dashboard
- Search courses dynamically
- Chat with an integrated assistant chatbot
- Persist enrollment data across sessions

---

## Tech Stack

- Angular 8
- TypeScript
- RxJS
- JSON Server
- Angular Router
- Reactive Forms
- Bootstrap
- LocalStorage
- REST API Integration

---

## Features Implemented

### Authentication
- Login
- Registration
- Route Guards
- Auth Interceptor
- Session Persistence
- Reactive Forms
- Password Match Validator

### Courses
- Course Listing
- Course Search with debounceTime()
- Course Details Page
- Enroll/Unenroll Functionality
- Reusable Course Cards
- Query Param Search Persistence

### Dashboard
- Enrolled Courses
- Progress Tracking
- RxJS Data Loading
- AsyncPipe Rendering

### Chatbot
- Greetings & Small Talk
- Course Assistance
- Enrollment Assistance
- Progress Queries
- Date & Utility Responses
- Educational Responses
- Helpful Fallback Handling

### Architecture
- Lazy Loaded Modules
- CoreModule
- SharedModule
- Feature-Based Structure
- Services & Guards
- Interceptors
- RxJS State Management
- DTO & Interface Organization
- Environment Configuration

---

## Architecture Overview

The project uses Angular modular architecture, lazy loading, reusable components, RxJS observables, services, guards, interceptors, and reactive forms.

### Core Module
Contains:
- Singleton services
- Guards
- Interceptors
- Validators
- Models
- State management

### Shared Module
Contains:
- Reusable components
- Pipes
- Directives

### Feature Modules
Lazy-loaded feature modules:
- Auth
- Dashboard
- Courses
- Chat

### Layout Module Structure
Contains:
- Navbar
- Footer
- Not Found page

---

## Folder Structure

src/app/
  core/
    guards/
    interceptors/
    models/
      dto/
      interfaces/
    services/
    state/
    validators/

  features/
    auth/
    chat/
    courses/
    dashboard/

  layout/

  shared/
    components/
    directives/
    pipes/

---

## Routing

- `/auth` → Login page
- `/auth/register` → Registration page
- `/dashboard` → Protected dashboard
- `/courses` → Protected course catalog
- `/courses/:id` → Course detail page
- `/chat` → Chatbot assistant
- `**` → Not Found route

---

## Reactive Forms

Implemented using:
- FormBuilder
- FormGroup
- Angular Validators

Validation includes:
- Required fields
- Email validation
- Password minimum length
- Confirm password matching

---

## RxJS Usage

The project uses RxJS extensively:

- `async` pipe for view rendering
- `combineLatest()`
- `forkJoin()`
- `switchMap()`
- `debounceTime(300)`
- `distinctUntilChanged()`
- `takeUntil()` for memory leak prevention

---

## Guards And Interceptors

### Guards
- `AuthGuard`
- `UnsavedChangesGuard`

### Interceptors
- Authorization header injection
- Global HTTP error handling

---

## JSON Server Setup

The local mock API uses:

- users
- courses
- enrollments

Start API:

npm run api

API endpoints:

http://localhost:3000/users
http://localhost:3000/courses
http://localhost:3000/enrollments

---

## Run Commands

### Install Dependencies

npm install

### Start JSON Server

npm run api

### Start Angular App

ng serve

Application runs at:
http://localhost:4200

---

## Angular 8 Compatibility (Node 18+)

For PowerShell:

```powershell
$env:NODE_OPTIONS="--openssl-legacy-provider"
npm run api
```

In another terminal:

```powershell
$env:NODE_OPTIONS="--openssl-legacy-provider"
ng serve
```

---

## Build Command

npm run build -- --source-map=false


---

## Demo Credentials

Email: student@joyful.com
Password: 123456

---

## Screenshots

### Login Page
![Login](assets/screenshots/login.png)

### Dashboard
![Dashboard](assets/screenshots/dashboard.png)

### Courses
![Courses](assets/screenshots/courses.png)

### Chatbot
![Chatbot](assets/screenshots/chatbot.png)

### Course Details
![Details](assets/screenshots/details.png)

### Enrollment Flow
![Enrollment](assets/screenshots/enrollment.png)

---

## Demo Video

https://drive.google.com/file/d/1fc8093eElXCKqkpQR_pBSoKGwZaG5i3m/view?usp=sharing

---

## Features Demonstrated

- Authentication
- Route Protection
- Enrollment Persistence
- Course Search
- Reactive Forms
- Chatbot Interaction
- Reusable Components
- Lazy Loading
- RxJS Architecture
- State Management

---

## Future Improvements

- Replace JSON Server with production backend
- JWT Refresh Token Handling
- Unit Testing
- E2E Testing
- Pagination
- Admin Dashboard
- AI-Powered Chatbot Enhancements

---

## Author

Parvani