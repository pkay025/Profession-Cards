# Family Network

Family Network is an Expo app for discovering and connecting with relatives. Members sign in by email, create a private family space or join one, maintain a profile, search and filter relatives, and send persistent waves.

## Features

- Email magic-link authentication
- Private family spaces enforced with Supabase Row Level Security
- Family profiles, directory search, and personality filters
- Persistent wave connections
- Profile details and editing
- Responsive layout for Android, iOS, and web

## Tech Stack

- Expo 52, React 18, React Native 0.76
- Supabase Auth and Postgres
- `expo-secure-store` for native session storage; browser local storage on web

## Set Up Supabase

1. Create a Supabase project.
2. In the Supabase SQL Editor, run [`supabase/migrations/20261230000000_family_network.sql`](supabase/migrations/20261230000000_family_network.sql).
3. In **Authentication → URL Configuration**, add your web development and deployment URLs, plus the native redirect `familynetwork://auth/callback`.
4. Configure the Supabase email template and SMTP settings for magic-link delivery. Use a production SMTP provider before inviting family members.
5. Copy `.env.example` to `.env.local` and fill in your project URL and anon/publishable key:

   ```dotenv
   EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   EXPO_PUBLIC_SUPABASE_ANON_KEY=your-supabase-publishable-key
   ```

   The publishable/anon key is intended for client apps. **Never put a Supabase `service_role` or secret key in the app or any `EXPO_PUBLIC_` variable.**

## Add a Family Member

1. The family member signs in once with their email link. This creates an auth account, but does not grant access to any existing family data.
2. In the Supabase SQL Editor, look up the user's auth ID and your family's ID:

   ```sql
   select id, email from auth.users where email = 'relative@example.com';
   select id, name from public.family_spaces;
   ```

3. Add the member to the intended family using those IDs:

   ```sql
   insert into public.family_memberships (family_id, user_id, role)
   values ('FAMILY_UUID', 'USER_UUID', 'member');
   ```

   The database creates a starter profile automatically. The member can then edit it in the app. Only family members can read that family's profiles; clients cannot add themselves to a family.

## Run Locally

Requirements: Node.js 18 or newer and npm.

```bash
npm install
npm start
```

Then press `a` for Android, `i` for iOS, or `w` for web. For native magic-link callbacks, install and launch a development build with the configured `familynetwork` scheme; Expo Go does not support custom app schemes reliably.

## Project Structure

```text
.
├── App.js                            # Authentication, family directory, and profile flows
├── components/
│   ├── ProfileEditor.js              # Member profile form
│   ├── ProCard.js                    # Reusable family profile card
│   └── SignInScreen.js               # Email magic-link sign-in
├── lib/supabase.js                   # Supabase client and session storage
├── supabase/migrations/              # Database schema, RLS policies, and RPCs
├── app.json                          # Expo configuration and app link scheme
└── .env.example                      # Local Supabase configuration template
```

The app requires a configured Supabase project and the SQL migration. Without those settings it displays setup instructions rather than loading sample family data.
