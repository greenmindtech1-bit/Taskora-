<img width="1536" height="1024" alt="image" src="https://github.com/user-attachments/assets/90ddea0a-29ce-4fb4-bee6-6638e9b8e6ff" /># Taskora — Personal To-Do List Application

<p align="center">
  <strong>Stay organised. Get things done.</strong>
</p>

<p align="center">
  A simple, secure and responsive personal task management application.
</p>

<p align="center">
  Built with Next.js, TypeScript, Tailwind CSS and Supabase.
</p>

---

## About the Project

**Taskora** is a personal To-Do List web application developed by **GreenMind Technologies** as part of the ATF Warm-Up Exercise.

The application allows users to create personal task lists, manage individual tasks, track completion progress and organise their daily activities through a clean and intuitive interface.

Taskora is designed around simplicity. Rather than introducing unnecessary productivity features, the application focuses on delivering a reliable experience with secure authentication, persistent data storage and user-specific task management.

The project demonstrates the ability to design, develop, secure, test and deploy a complete full-stack web application.



## Project Information

| Detail | Description |
|---|---|
| Project Name | Taskora |
| Project Type | Personal To-Do List Web Application |
| Development Team | GreenMind Technologies |
| Challenge | ATF Warm-Up Exercise |
| Frontend | Next.js |
| Programming Language | TypeScript |
| Styling | Tailwind CSS |
| Authentication | Supabase Auth |
| Database | Supabase PostgreSQL |
| Hosting | Vercel |
| Repository | GitHub |

## Live Application

- **Live Website:** [Add deployed Vercel URL]
- **GitHub Repository:** [Add GitHub repository URL]
- **Development Team:** GreenMind Technologies

> Replace the placeholders above with the actual links after deployment.

---

## Features

Taskora focuses on the core functionality required by the ATF challenge.

### 1. User Authentication

Users can securely create accounts and access their personal task lists.

Features include:

- User registration with email and password.
- User login.
- User logout.
- Persistent authentication sessions.
- Protected application routes.
- Form validation.
- Clear authentication error messages.
- Secure password handling through Supabase Auth.

Unauthenticated visitors are redirected to the login page when attempting to access protected application areas.

### 2. Personal To-Do Lists

Authenticated users can manage multiple personal task lists.

Features include:

- Create a new list.
- View all personal lists.
- Rename existing lists.
- Delete lists with a confirmation step.
- View the number of open tasks in each list.
- Select a list to manage its tasks.

Each user's lists are private and accessible only to their authenticated account.

### 3. Task Management

Users can manage individual tasks within their selected lists.

Features include:

- Add new tasks.
- Edit existing task descriptions.
- Mark tasks as completed.
- Reopen completed tasks.
- Delete tasks.
- Visually distinguish completed tasks from open tasks.

Completed tasks are displayed differently to make task progress easy to understand.

### 4. Progress Tracking

Taskora provides simple progress indicators to help users understand their task completion status.

Users can see:

- Total tasks in a list.
- Number of open tasks.
- Number of completed tasks.
- Overall completion progress.

### 5. Responsive Interface

Taskora is designed to work across different screen sizes.

The interface supports:

- Desktop computers.
- Laptops.
- Tablets.
- Mobile devices.

The layout adapts to smaller screens while keeping essential task management controls accessible.

### 6. Data Persistence

Task lists and tasks are stored in Supabase PostgreSQL.

This means:

- Data remains available after refreshing the browser.
- Users can log out and return without losing their data.
- Users can access their lists from different browsers and devices.
- Data is not dependent on browser local storage.

---

## Technology Stack

Taskora uses modern web technologies to deliver a secure and maintainable application.

| Technology | Purpose |
|---|---|
| Next.js | Application framework and routing |
| TypeScript | Type safety and maintainability |
| Tailwind CSS | Responsive interface styling |
| Lucide React | Interface icons |
| Supabase Auth | User authentication |
| Supabase PostgreSQL | Persistent database |
| Supabase Row Level Security | User data protection |
| Vercel | Application hosting |
| GitHub | Source code management |

### Architecture Overview

The application follows a client-server architecture.

```text
                 USER
                   |
                   |
            Desktop / Mobile
                   |
                   |
             NEXT.JS APP
             (Vercel Hosting)
                   |
          ---------------------
          |                   |
      Authentication     Application Logic
          |                   |
          |                   |
       SUPABASE              DATABASE
       AUTH                  PostgreSQL
          |                   |
          |                   |
      User Sessions      Lists and Items
                              |
                              |
                       ROW LEVEL SECURITY
                              |
                              |
                      User Data Isolation
```

Supabase handles authentication and persistent storage, while Next.js manages application routing, server-side operations and the user interface.

---

## Application Requirements

To run the application locally, you need:

- Node.js (use a currently supported LTS version).
- npm.
- Git.
- A GitHub account.
- A Supabase account.
- A Vercel account for deployment.

---

## Getting Started

Follow these instructions to run Taskora locally.

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/taskora.git
```

Navigate into the project directory:

```bash
cd taskora
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env.local` file in the root directory.

Add the following variables:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url

NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_or_publishable_key
```

Replace the placeholder values with the credentials from your Supabase project.

**Important:**

- Never commit `.env.local` to GitHub.
- Never expose the Supabase service role key in frontend code.
- Keep private credentials out of source control.
- Configure production environment variables separately in Vercel.

### 4. Configure Supabase

Create a new project in the Supabase dashboard.

Visit:

https://supabase.com/

After creating the project:

1. Open Project Settings.
2. Navigate to API settings.
3. Copy the project URL.
4. Copy the appropriate public client key.
5. Add both values to `.env.local`.

### 5. Create the Database Tables

Open the Supabase SQL Editor.

Execute the following SQL migration to create the application tables and security policies.

#### Lists Table

```sql
CREATE TABLE public.lists (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL CHECK (length(trim(name)) > 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

#### Items Table

```sql
CREATE TABLE public.items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    list_id UUID NOT NULL REFERENCES public.lists(id) ON DELETE CASCADE,
    title TEXT NOT NULL CHECK (length(trim(title)) > 0),
    is_completed BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

#### Database Indexes

```sql
CREATE INDEX idx_lists_user_id
ON public.lists(user_id);

CREATE INDEX idx_items_list_id
ON public.items(list_id);
```

### 6. Configure Row Level Security

Enable Row Level Security on both tables.

```sql
ALTER TABLE public.lists ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.items ENABLE ROW LEVEL SECURITY;
```

#### Lists Security Policies

Users can only access lists belonging to their authenticated account.

```sql
CREATE POLICY "Users can view their own lists"
ON public.lists
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);
```

```sql
CREATE POLICY "Users can create their own lists"
ON public.lists
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);
```

```sql
CREATE POLICY "Users can update their own lists"
ON public.lists
FOR UPDATE
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);
```

```sql
CREATE POLICY "Users can delete their own lists"
ON public.lists
FOR DELETE
TO authenticated
USING (auth.uid() = user_id);
```

#### Items Security Policies

Users can only access items belonging to lists they own.

```sql
CREATE POLICY "Users can view items in their own lists"
ON public.items
FOR SELECT
TO authenticated
USING (
    EXISTS (
        SELECT 1
        FROM public.lists
        WHERE lists.id = items.list_id
        AND lists.user_id = auth.uid()
    )
);
```

```sql
CREATE POLICY "Users can add items to their own lists"
ON public.items
FOR INSERT
TO authenticated
WITH CHECK (
    EXISTS (
        SELECT 1
        FROM public.lists
        WHERE lists.id = items.list_id
        AND lists.user_id = auth.uid()
    )
);
```

```sql
CREATE POLICY "Users can update items in their own lists"
ON public.items
FOR UPDATE
TO authenticated
USING (
    EXISTS (
        SELECT 1
        FROM public.lists
        WHERE lists.id = items.list_id
        AND lists.user_id = auth.uid()
    )
)
WITH CHECK (
    EXISTS (
        SELECT 1
        FROM public.lists
        WHERE lists.id = items.list_id
        AND lists.user_id = auth.uid()
    )
);
```

```sql
CREATE POLICY "Users can delete items in their own lists"
ON public.items
FOR DELETE
TO authenticated
USING (
    EXISTS (
        SELECT 1
        FROM public.lists
        WHERE lists.id = items.list_id
        AND lists.user_id = auth.uid()
    )
);
```

These policies establish database-level ownership checks. The application must also verify authentication and authorization in its server-side operations.

> Run this SQL only when creating a fresh database. If your project already has tables or policies, review the existing migration state before applying it again.

### 7. Run the Development Server

Start the local development server:

```bash
npm run dev
```

Open your browser and visit:

```text
http://localhost:3000
```

The application should now be available locally.

---

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm run start` | Start the production server |
| `npm run lint` | Run linting if configured in package.json |

---

## Project Structure

The project follows a modular Next.js structure.

```text
taskora/
│
├── app/
│   ├── login/
│   │   └── page.tsx
│   │
│   ├── signup/
│   │   └── page.tsx
│   │
│   ├── dashboard/
│   │   ├── page.tsx
│   │   └── [listId]/
│   │       └── page.tsx
│   │
│   ├── auth/
│   │   └── callback/
│   │
│   ├── layout.tsx
│   ├── page.tsx
│   └── globals.css
│
├── components/
│   ├── auth/
│   ├── layout/
│   ├── lists/
│   ├── tasks/
│   └── ui/
│
├── lib/
│   ├── supabase/
│   └── utils/
│
├── types/
│
├── public/
│
├── supabase/
│   └── migrations/
│
├── .env.local
├── .gitignore
├── package.json
├── tailwind.config.ts
├── tsconfig.json
└── README.md
```

The exact structure may vary slightly depending on the final implementation.

---

## Application Security

Security is a fundamental part of Taskora.

The application uses several security measures.

### Authentication Security

- Supabase Auth manages user accounts.
- Passwords are not stored as plain text by the application.
- Authenticated sessions are maintained securely.
- Private pages require authentication.

### Database Security

- Row Level Security is enabled on application tables.
- Each list is associated with an authenticated user.
- Items are accessible only through lists owned by that user.
- Database policies enforce ownership independently of the interface.

### Application Security

- Server-side authentication checks.
- Server-side ownership verification.
- Environment variables for credentials.
- Input validation.
- Protected application operations.
- No service role credentials exposed to the browser.

Security must be verified against both normal application usage and direct database/API requests.

---

## Deployment on Vercel

Taskora is designed for deployment on Vercel.

### Step 1: Push the Project to GitHub

Initialize Git if necessary:

```bash
git init
```

Add the project files:

```bash
git add .
```

Commit the changes:

```bash
git commit -m "Initial Taskora application"
```

Connect the GitHub repository:

```bash
git remote add origin https://github.com/YOUR_USERNAME/taskora.git
```

Push the project:

```bash
git branch -M main
git push -u origin main
```

### Step 2: Import the Repository into Vercel

1. Visit https://vercel.com/
2. Sign in with GitHub.
3. Select Add New Project.
4. Import the Taskora repository.
5. Configure the project settings.
6. Add the required environment variables.

### Step 3: Configure Environment Variables

Add the following production environment variables in Vercel:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url

NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_or_publishable_key
```

Use the same Supabase project configured for the application.

### Step 4: Deploy

Click Deploy.

Vercel will build and deploy the application.

After successful deployment, Vercel will provide a public HTTPS URL.

### Step 5: Configure Supabase Authentication

In Supabase Authentication settings:

1. Configure the production Site URL.
2. Add the Vercel production URL to the allowed redirect URLs.
3. Configure any authentication callback routes used by the application.
4. Verify registration, email confirmation if enabled, login and logout.

### Step 6: Verify the Live Application

Test the deployed application, not just the local development version.

Confirm that authentication, list management, task management and database persistence work correctly.

---

## Testing Checklist

The following checklist should be completed before the application is submitted.

### Authentication

- [ ] New users can register.
- [ ] Registered users can log in.
- [ ] Users can log out.
- [ ] Sessions persist across page refreshes.
- [ ] Signed-out visitors cannot access private pages.
- [ ] Invalid login credentials show clear errors.
- [ ] Duplicate registrations are handled correctly.
- [ ] Empty form fields are validated.

### Lists

- [ ] Users can create lists.
- [ ] Users can view their own lists.
- [ ] Users can rename lists.
- [ ] Users can delete lists.
- [ ] Delete confirmation works.
- [ ] Open-task counts display correctly.

### Tasks

- [ ] Users can add tasks.
- [ ] Users can edit tasks.
- [ ] Users can mark tasks as completed.
- [ ] Users can reopen completed tasks.
- [ ] Users can delete tasks.
- [ ] Completed tasks look different from open tasks.

### Data and Security

- [ ] Data is stored in Supabase PostgreSQL.
- [ ] Data persists after refreshing the page.
- [ ] Data is available across different devices.
- [ ] Users cannot access another user's lists.
- [ ] Users cannot access another user's tasks.
- [ ] Editing URLs does not bypass authorization.
- [ ] Direct API requests cannot bypass RLS.

### Deployment and Responsiveness

- [ ] Application builds successfully.
- [ ] Application is deployed to Vercel.
- [ ] Public HTTPS URL is accessible.
- [ ] Desktop layout works correctly.
- [ ] Mobile layout works correctly.
- [ ] Authentication works on the live URL.
- [ ] Database operations work on the live URL.

---

## Known Issues

Document any outstanding bugs, limitations or incomplete functionality here before submission.

If there are no known issues after testing, update this section accordingly.

---

## Deliverables

The ATF Warm-Up Exercise requires the following submission materials:

| Deliverable | Status |
|---|---|
| Live application URL | To be added |
| GitHub repository | To be added |
| README documentation | Included |
| Test account | To be prepared |
| Demo video (optional) | To be prepared |

### Test Account

Prepare a dedicated judging account with:

- A working email address.
- A working password.
- At least one populated task list.
- A mixture of completed and open tasks.

Do not publish the password of a private personal account in this repository. Share the judging credentials through the designated submission channel.

---

## Future Improvements

The initial release focuses exclusively on the mandatory requirements.

Optional improvements may be considered after all core functionality has been implemented, tested and deployed.

Possible improvements include:

- Due dates.
- Task reordering.
- Task filtering.
- Password reset.
- Google or GitHub authentication.
- Accessibility enhancements.
- Dark mode.
- Automated testing and continuous integration.

These improvements are not part of the initial mandatory scope.

---

## Development Team

**GreenMind Technologies**

Building practical technology solutions through innovation, creativity and engineering.

**Project:** Taskora  
**Challenge:** ATF Warm-Up Exercise

---

## License

This project was developed for the ATF Warm-Up Exercise by GreenMind Technologies.

Add an appropriate open-source license if the team decides to distribute the source code under one.

## UI design reference

The interface was built from these design mockups.

![Login and sign-up screens](docs/images/auth-screens.png)

![Dashboard](docs/images/dashboard.png)

## Automated tests

- 
pm test runs the unit tests (validation rules, progress calculation).
- GitHub Actions runs typecheck, tests and a production build on every push.
- 	ests/rls.test.ts is an optional live check that one user cannot read or change another user's data. It is skipped unless RLS_TEST=1 is set.
