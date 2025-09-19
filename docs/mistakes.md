# Mistakes and Lessons Learned

This document tracks common issues encountered during development and their solutions to help prevent recurring problems.

## Login Errors

**Issue Date**: September 18, 2025  
**Severity**: High - Complete authentication failure  
**Time to Resolution**: ~2 hours  

### Problem Summary
The login page was completely non-functional with "Email or password is incorrect" errors for all users, even with valid credentials.

### Root Causes Identified

#### 1. Missing Environment Variables
- **Issue**: No `.env` file existed in the frontend project
- **Symptom**: Supabase client using fallback values (`https://localhost`, `public-anon-key`)
- **Detection**: Environment variables were undefined in browser console
- **Fix**: Created `/fe/.env` with proper `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`

#### 2. Truncated API Key in Environment Loading
- **Issue**: API key was truncated from 208 characters to 99 characters during environment variable parsing
- **Symptom**: "Invalid API key" errors (status 401) despite correct key in `.env` file
- **Detection**: Browser console showed truncated key ending with "...aXlrIi" instead of full key
- **Root Cause**: Vite has issues parsing very long environment variable values (JWT tokens)
- **Fix**: Split API key into two environment variables and concatenate them in code:
  ```javascript
  // .env
  VITE_SUPABASE_ANON_KEY_PART1=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhobG52eHZtaGZoZmxjeXdxaXlr
  VITE_SUPABASE_ANON_KEY_PART2=Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTgwMTkyNzEsImV4cCI6MjA3MzU5NTI3MX0.hXnglfV6tRaUj6vWING4HqKZTus6BRv4hMkuFFDgex8
  
  // supabaseClient.js
  (import.meta.env.VITE_SUPABASE_ANON_KEY_PART1 ?? '') + (import.meta.env.VITE_SUPABASE_ANON_KEY_PART2 ?? '')
  ```

#### 3. Improper User Creation in Database
- **Issue**: Users created directly in `auth.users` table with manual password encryption
- **Symptom**: "Invalid credentials" errors with status 400
- **Detection**: Raw database queries showed users existed but authentication failed
- **Root Cause**: Password encryption method incompatible with Supabase Auth expectations
- **Fix**: Used proper `supabaseClient.auth.signUp()` API for user creation

#### 4. Email Domain Restrictions  
- **Issue**: Test email domains like `@example.com` are blocked/invalid in Supabase
- **Symptom**: "email_address_invalid" error (status 400) during signup
- **Detection**: Signup worked with `@gmail.com` but failed with `@example.com`
- **Root Cause**: Supabase validates email domains and blocks common test/placeholder domains
- **Fix**: Used realistic email domains (`@gmail.com`, `@yahoo.com`, etc.) for test accounts
- **Note**: This issue was initially masked by the truncated API key problem

#### 5. Email Confirmation Requirements
- **Issue**: Users created via signup API require email confirmation before login
- **Symptom**: Users created successfully but couldn't login (401 errors)
- **Detection**: `email_confirmed_at` was null in database
- **Fix**: Manually set `email_confirmed_at = now()` in database for test users

#### 6. Missing User Metadata for Role-Based Routing
- **Issue**: Roles stored only in `public.users` table, not in auth user metadata
- **Symptom**: Login succeeded but role extraction failed, causing "incorrect credentials" message
- **Detection**: `app_metadata` and `user_metadata` were null
- **Fix**: Ensured roles are stored in `user_metadata` during signup

### Prevention Strategies

#### Environment Variable Management
- [ ] Always create `.env.example` template files
- [ ] Document required environment variables in README
- [ ] Add environment variable validation on app startup
- [ ] Use shorter variable names if truncation issues persist
- [ ] Consider using `.env.local` for sensitive values

#### User Management Best Practices
- [ ] Always use Supabase Auth APIs for user creation (never direct DB insertion)
- [ ] Create database triggers to auto-populate `public.users` from auth events
- [ ] Use realistic email domains for testing (avoid `@example.com`)
- [ ] Set up automated email confirmation for development environments
- [ ] Store user roles in both `user_metadata` and `public.users` for consistency

#### Testing and Debugging
- [ ] Create comprehensive authentication test suite
- [ ] Add environment variable validation in test setup
- [ ] Test with multiple user roles and scenarios
- [ ] Use Playwright for end-to-end authentication flows
- [ ] Monitor browser console for truncated values during development

#### Development Workflow
- [ ] Verify environment variables are loaded correctly before testing
- [ ] Check both Supabase client configuration and actual API responses
- [ ] Test authentication flow immediately after environment setup
- [ ] Document test user credentials and creation process

### Test Users Created
- **Reader**: `tungreader@gmail.com` / `Password123!`
- **Librarian**: `tunglib@gmail.com` / `Password123!`

### Files Modified
- `/fe/.env` - Created with Supabase credentials
- `/fe/src/supabaseClient.js` - Temporarily hardcoded, then reverted to env vars
- Database: Created users via signup API and confirmed emails

### Tools Used for Resolution
- Playwright for browser automation and testing
- Supabase MCP for database queries and user management
- Browser developer tools for debugging API calls and environment variables

### Key Takeaways
1. **Environment variables can fail silently** - Always verify they're loaded correctly
2. **Direct database manipulation breaks authentication** - Use proper APIs
3. **Email domains matter** - Some domains are blocked by auth providers
4. **Test early and often** - Authentication should be the first thing tested after setup
5. **Role-based systems need metadata in multiple places** - Consider data consistency

---

*Next similar issue: Check environment variables first, then API key loading, then user creation method*
