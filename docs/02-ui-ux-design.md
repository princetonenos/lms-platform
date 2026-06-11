# Phase 2: UI/UX Design System & Page Specifications

## 1. Design Philosophy

### 1.1 Core Principles

1. **Clarity Over Decoration**: Educational software must minimize cognitive load. Every element serves a purpose.
2. **Progressive Disclosure**: Show only what's needed for the current task. Advanced options are one click away.
3. **Consistent Patterns**: Same actions work the same way everywhere. Muscle memory reduces training time.
4. **Accessibility First**: WCAG 2.1 AA compliance minimum. Works with screen readers, keyboard navigation, color blindness.
5. **Mobile-Responsive**: Teachers and students use tablets and phones. All features work on 320px+ widths.
6. **Performance Perceived**: Skeleton loaders, optimistic updates, instant feedback. "Fast" feels faster.

### 1.2 Visual Identity

**Mood**: Clean, trustworthy, modern, educational but not childish.

**Inspirations**: Linear (clarity), Notion (information density), Google Classroom (familiarity), Vercel (modernism).

---

## 2. Design System Specifications

### 2.1 Color System

```
Primary Palette:
├── Brand:       #2563EB (Blue 600) - Trust, education, links, primary actions
├── Brand Dark:  #1D4ED8 (Blue 700) - Hover states
├── Brand Light: #DBEAFE (Blue 100) - Backgrounds, badges
│
Semantic Colors:
├── Success:     #10B981 (Emerald 500) - Completed, paid, present
├── Success Lt:  #D1FAE5 (Emerald 100) - Success backgrounds
├── Warning:     #F59E0B (Amber 500) - Pending, due soon, warnings
├── Warning Lt:  #FEF3C7 (Amber 100) - Warning backgrounds
├── Danger:      #EF4444 (Red 500) - Failed, absent, overdue, destructive
├── Danger Lt:   #FEE2E2 (Red 100) - Error backgrounds
├── Info:        #3B82F6 (Blue 500) - Informational, in-progress
│
Neutral Palette:
├── Text Primary:   #0F172A (Slate 900) - Headings, primary text
├── Text Secondary: #475569 (Slate 600) - Labels, descriptions
├── Text Muted:     #94A3B8 (Slate 400) - Placeholders, disabled
├── Border:         #E2E8F0 (Slate 200) - Dividers, borders
├── Border Light:   #F1F5F9 (Slate 100) - Subtle separators
├── Surface:        #FFFFFF (White) - Cards, modals, popovers
├── Background:     #F8FAFC (Slate 50) - Page backgrounds
├── Background Dark:#0F172A (Slate 900) - Dark mode primary
```

**Dark Mode**: Full dark mode support using `dark:` Tailwind variants. Dark mode is **not** just inverted colors — it's a dedicated palette.

### 2.2 Typography

```
Font Family: Inter (Google Fonts) + system-ui fallback

Scale:
├── Display:    48px / 1.1 / -0.02em / font-bold   (Landing hero)
├── H1:         36px / 1.2 / -0.01em / font-bold   (Page titles)
├── H2:         24px / 1.3 / 0em / font-semibold    (Section headers)
├── H3:         20px / 1.4 / 0em / font-semibold    (Card titles, modal titles)
├── H4:         16px / 1.5 / 0em / font-semibold    (Subsection, table headers)
├── Body:       14px / 1.5 / 0em / font-normal      (Primary content)
├── Body Small: 13px / 1.5 / 0em / font-normal      (Secondary content)
├── Caption:    12px / 1.4 / 0.01em / font-medium    (Labels, badges, timestamps)
```

### 2.3 Spacing System

Base unit: **4px**

```
├── xs:   4px   (micro gaps)
├── sm:   8px   (tight spacing)
├── md:   16px  (default padding)
├── lg:   24px  (section gaps)
├── xl:   32px  (card padding)
├── 2xl:  48px  (page sections)
├── 3xl:  64px  (major separations)
```

**Container Widths**:
- Full: 100% (mobile-first)
- Max: 1280px centered (desktop dashboards)
- Reading: 720px (content-heavy pages)

### 2.4 Grid System

- **Dashboard**: 12-column grid, 24px gutters
- **Cards**: CSS Grid with auto-fill, min 320px, gap 16px
- **Forms**: Single column (mobile), two-column at 768px+, three-column at 1024px+

### 2.5 Component Specifications

#### Buttons

```
Variants:
├── Primary:   bg-blue-600 text-white hover:bg-blue-700 active:bg-blue-800
├── Secondary: bg-white border border-slate-200 text-slate-700 hover:bg-slate-50
├── Ghost:     bg-transparent text-slate-600 hover:bg-slate-100
├── Danger:    bg-red-600 text-white hover:bg-red-700
├── Link:      bg-transparent text-blue-600 hover:underline
│
Sizes:
├── sm:  h-8 px-3 text-xs   (Table actions, tags)
├── md:  h-10 px-4 text-sm  (Default)
├── lg:  h-12 px-6 text-base (Hero, mobile touch)
│
States:
├── Default, Hover, Active, Focus (ring-2 ring-blue-500 ring-offset-2)
├── Disabled: opacity-50 cursor-not-allowed
├── Loading: spinner icon + reduced opacity
```

#### Inputs

```
Style:
├── h-10 px-3 bg-white border border-slate-200 rounded-lg
├── Focus: border-blue-500 ring-2 ring-blue-500/20
├── Error: border-red-500 ring-2 ring-red-500/20 + red error text below
├── Label: text-sm font-medium text-slate-700 mb-1.5
├── Helper: text-xs text-slate-500 mt-1
│
Types:
├── Text, Email, Password, Number, Date, DateTime, Select, Textarea
├── Search: with magnifying glass icon, clear button
├── File: Drag-and-drop zone with file list
```

#### Cards

```
Container: bg-white rounded-xl border border-slate-200 shadow-sm
Padding: p-6 (default), p-4 (compact)
Hover (interactive): shadow-md border-slate-300 transition-all
Header: flex justify-between items-center mb-4 border-b border-slate-100 pb-4 (optional)
Footer: flex justify-between items-center mt-4 border-t border-slate-100 pt-4 (optional)
```

#### Tables

```
Container: bg-white rounded-xl border border-slate-200 overflow-hidden
Header Row: bg-slate-50 border-b border-slate-200 py-3 px-4 text-xs font-medium text-slate-500 uppercase tracking-wider
Data Row: py-3 px-4 text-sm text-slate-700 border-b border-slate-100 last:border-0
Hover Row: bg-slate-50/50
Selected Row: bg-blue-50
Actions: Right-aligned, hidden until hover (desktop), always visible (mobile as buttons)
Empty State: Centered illustration + message + CTA
```

#### Badges

```
Styles:
├── Status: Green (active/complete), Amber (pending), Red (overdue/failed), Blue (in-progress), Slate (draft)
├── Size: sm (h-5 text-xs px-2), md (h-6 text-xs px-2.5)
├── Shape: rounded-full for statuses, rounded-md for categories
```

#### Avatars

```
Sizes: xs(20px), sm(28px), md(36px), lg(48px), xl(64px)
Fallback: Initials on colored background (deterministic from name)
Group: Overlapping stack with -space-x-2, border-2 border-white
```

#### Dialogs/Modals

```
Overlay: bg-black/50 backdrop-blur-sm
Container: bg-white rounded-xl shadow-xl max-w-lg w-full mx-auto
Header: p-4 border-b flex justify-between items-center
Body: p-4 max-h-[70vh] overflow-y-auto
Footer: p-4 border-t flex justify-end gap-2
Animation: fade-in + scale-95 → scale-100
```

#### Toast Notifications

```
Position: Bottom-right (desktop), top (mobile)
Duration: 4 seconds (auto-dismiss), 10 seconds for errors
Types: Success, Error, Warning, Info
Action: Optional undo/link button
Animation: Slide in from right, fade out
```

#### Navigation

```
Sidebar (Desktop):
├── Width: 280px (expanded), 72px (collapsed)
├── Background: bg-white border-r border-slate-200
├── Section Headers: px-4 py-2 text-xs font-semibold text-slate-400 uppercase
├── Nav Item: px-3 py-2 mx-2 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900
├── Active: bg-blue-50 text-blue-700 border-l-2 border-blue-600 (or bg-blue-600 text-white for compact)
├── Icon: 20px, mr-3 (expanded only)
│
Mobile Navigation:
├── Bottom sheet or hamburger menu
├── Priority+ pattern: show most-used, rest in "More"
```

---

## 3. Page Specifications

### 3.1 Public Pages (Marketing Site)

#### Landing Page

**Layout**: Single page, 6 sections, sticky header
**Navigation**: Logo (left), Links (center: Features, Pricing, About, Contact), CTA buttons (right: Login, Get Started)
**Sections**:
1. **Hero**: Full-width gradient background (slate-900 to slate-800), left-aligned text, right product screenshot/mockup. H1: "The modern platform for education." CTA: "Start Free Trial" (primary) + "Watch Demo" (secondary with play icon).
2. **Logos Bar**: "Trusted by institutions worldwide" - grayscale institution logos in a row.
3. **Features Grid**: 3x2 grid of feature cards (icon + title + description). Features: Multi-tenant, AI-Powered, Real-time Collaboration, Advanced Analytics, Parent Portal, Mobile Ready.
4. **Product Showcase**: Alternating left/right layout with screenshots and descriptions.
5. **Testimonials**: Carousel of quotes with avatar, name, role, institution.
6. **Pricing Teaser**: "Simple, transparent pricing" + 3 tier cards + "View full comparison" link.
7. **CTA Section**: Centered, gradient background. "Ready to transform your institution?"
8. **Footer**: 4-column layout (Product, Resources, Company, Legal) + newsletter signup.

**Responsive**: Hero text centers on mobile. Grid becomes single column. Pricing cards stack.

#### Pricing Page

**Layout**: Centered container, max-w-5xl
**Header**: "Simple pricing for every institution" + subtitle
**Toggle**: Monthly / Annually (save 20%)
**Cards (3 tiers)**:

| Feature | Free | Professional | Enterprise |
|---------|------|--------------|------------|
| Price | $0 | $3/student/mo | Custom |
| Students | 50 max | Unlimited | Unlimited |
| Storage | 5GB | 100GB | Unlimited |
| AI Features | ❌ | ✅ | ✅ + Custom |
| Support | Community | Priority | Dedicated |
| API Access | ❌ | ✅ | ✅ |
| Custom Domain | ❌ | ❌ | ✅ |

**Card Design**: Popular plan (Professional) highlighted with blue border and "Most Popular" badge. Feature list with check/x icons. CTA button at bottom.

**FAQ**: Accordion with 6 common questions below pricing cards.

**Comparison Table**: Full feature matrix for all tiers (collapsible).

#### Login Page

**Layout**: Split screen (desktop): Left side with branded illustration/pattern (40%), right side form (60%). Mobile: Full-screen form.
**Form**:
- Institution slug input (with auto-complete or subdomain suggestion)
- Email input
- Password input (with show/hide toggle)
- "Remember me" checkbox
- "Forgot password?" link
- "Sign In" primary button (full width)
- Divider: "or continue with"
- OAuth buttons: Google, Microsoft (institutional common)
- Footer: "Don't have an account? Contact your institution" (no public signup for students)

**States**:
- Loading: Button shows spinner, inputs disabled
- Error: Toast notification + field-level validation errors
- Success: Redirect to dashboard

#### Register (Institution Application)

**Layout**: Full-width centered card, max-w-2xl
**Steps**: Multi-step form (Stepper at top)
1. Institution Info: Name, Type (School/College/Training), Country, Website
2. Admin Info: Full name, Email, Phone, Role
3. Plan Selection: Tier card selection
4. Verification: Email OTP + Terms acceptance

**Behavior**: Step validation prevents proceeding. Summary review before submit.

---

### 3.2 Super Admin Portal

**Layout**: Full dashboard with sidebar navigation
**Color Accent**: Indigo (to differentiate from institution admin)

#### Dashboard

**Layout**: Grid of stat cards + activity feed + charts
**Widgets**:
- **KPI Row (4 cards)**: Total Institutions, Active Users (7-day), Monthly Revenue, Open Support Tickets
- **Revenue Chart**: Line chart (last 12 months), toggle by plan tier
- **Institution Growth**: Bar chart (new institutions per month)
- **Recent Signups**: Table of latest institutions with status badges
- **System Health**: Mini status indicators (API, DB, Redis, Queue)
- **Support Tickets**: List of unresolved tickets with priority badges

#### Institution Management

**Layout**: Data table with advanced filters
**Toolbar**:
- Search by name/domain
- Filters: Status (Active/Trial/Suspended), Plan Tier, Country, Date Range
- Export CSV button
- "Add Institution" button (opens modal)

**Table Columns**: Name, Slug, Plan, Status (badge), Users count, Storage used, Created, Actions (View, Edit, Suspend, Impersonate)

**Row Actions Dropdown**:
- View Details (drawer with full info)
- Edit Settings (modal)
- Manage Subscription (modal with plan change)
- Impersonate Admin (opens institution as admin)
- Suspend/Activate

#### Subscription/Revenue Dashboard

**Layout**: Analytics-focused, chart-heavy
**Sections**:
- Revenue overview (MRR, ARR, churn rate)
- Plan distribution (pie chart)
- Revenue by institution type (bar chart)
- Failed payments table
- Upcoming renewals (next 30 days)

#### System Monitoring

**Layout**: Technical dashboard, dense information
**Widgets**:
- API request volume (last 24h)
- Error rate graph
- Average response time by endpoint
- Database connection pool status
- Redis memory usage
- Queue depth by type
- Slow queries (top 10)

---

### 3.3 Institution Admin Portal (School Admin)

**Layout**: Dashboard with sidebar, brand color adapts to institution
**Sidebar Sections**:
- Dashboard
- Academic (Years, Terms, Classes, Streams, Subjects, Timetables)
- People (Teachers, Students, Parents, Staff)
- Learning (Courses, Resources, Assignments)
- Assessment (Exams, Grades, Reports)
- Attendance (Records, Analytics)
- Finance (Fees, Invoices, Payments)
- Communication (Announcements, Messages)
- Reports & Analytics
- Settings (Institution, Academic, Users, Integrations)

#### Dashboard

**Widgets**:
- **Quick Stats**: Total Students, Teachers, Classes, Attendance Today %
- **Attendance Overview**: Mini heatmap/calendar showing this month's attendance
- **Upcoming Events**: List of exams, events, deadlines (next 7 days)
- **Recent Activity**: Feed of recent actions (student enrolled, grade published, etc.)
- **Pending Actions**: Cards for items needing attention (ungraded assignments, unpaid fees, unread messages)

#### Teacher Management

**Layout**: Table with card view toggle
**Table**: Avatar, Name, Email, Subjects, Classes, Status, Joined Date, Actions
**Actions**: View profile (drawer), Edit, Assign classes, Deactivate, Send message
**Bulk Actions**: Select multiple → Bulk message, Bulk assign, Export

#### Student Management

**Layout**: Same pattern as Teachers
**Additional Fields**: Class/Stream, Roll Number, Parent/Guardian, Admission Date
**Filters**: Class, Stream, Status, Admission Year
**Action**: View profile (comprehensive student profile drawer with tabs: Info, Academic, Attendance, Fees, Activity)

#### Academic Structure

**Layout**: Tree or nested cards
**Years**: List of academic years (e.g., 2025-2026) with status (Active/Archived)
- Each year shows terms (Term 1, Term 2, Term 3)
- Classes within year (Class 1, Class 2...)
- Streams within class (Stream A, Stream B)
- Subjects per class

**CRUD**: All entities support inline edit, drag reorder, add child.

#### Timetable Management

**Layout**: Calendar grid (week view, day columns as time slots)
- **Week View**: 5-7 day columns, 30-min time slot rows
- **Events**: Colored blocks (subject color) showing Class, Teacher, Room
- **Drag & Drop**: Move classes between slots
- **Conflict Detection**: Red highlight if teacher double-booked or room conflict
- **Actions**: Print, Export PDF, Publish to students

#### Fee Management

**Layout**: Tabbed interface
**Tabs**:
1. **Fee Structures**: Create/edit fee categories (Tuition, Transport, Library, etc.) with amounts per class
2. **Invoices**: Table of generated invoices with status (Paid/Pending/Overdue), filter by class/student/date
3. **Payments**: Record payments, view payment history
4. **Reports**: Collection summary, defaulters list, financial overview

---

### 3.4 Teacher Portal

**Layout**: Sidebar focused on teaching tasks
**Sidebar**:
- Dashboard
- My Classes
- Course Builder
- Assignments
- Quizzes
- Gradebook
- Attendance
- Lesson Planner
- Calendar
- Analytics
- Messages

#### My Classes

**Layout**: Card grid showing classes teacher is assigned to
**Class Card**:
- Class name + Stream
- Number of students
- Subject
- Next scheduled class (date/time)
- Quick actions: Take attendance, Post announcement, Add assignment

#### Course Builder

**Layout**: Two-pane (left: course structure tree, right: content editor)
**Left Pane**:
- Course title (editable)
- Modules (collapsible folders)
- Lessons (files, videos, text, quizzes)
- Drag to reorder

**Right Pane (Contextual)**:
- **Module View**: Module title, description, settings (availability, prerequisites)
- **Lesson View**: Rich text editor, file attachments, video embed, external links
- **Quiz View**: Question builder (see Quiz Builder)

**Actions**: Preview as student, Publish/Draft, Duplicate, Delete

#### Assignment Manager

**Layout**: Table of assignments with filter tabs (All, Draft, Published, Closed)
**Columns**: Title, Class, Due Date, Submissions (X/Y), Status, Actions
**Actions**: View (detail drawer), Edit, Duplicate, Delete, Grade (if submissions exist)

**Assignment Detail Drawer**:
- Instructions
- Attachments
- Due date + late submission toggle
- Rubric preview
- Submissions tab: List of students with submission status (Submitted/Not submitted/Late)
- Click student → Grade drawer

#### Gradebook

**Layout**: Spreadsheet-like grid (holy grail of teacher UI)
**Structure**:
- Rows: Students (name, roll number)
- Columns: Assessments (assignment name, max marks, weight)
- Cells: Score input (editable) with color coding (green for good, red for struggling)
- Frozen first column (student names)
- Frozen header row (assessment names)

**Features**:
- Click cell → inline score entry with validation (can't exceed max)
- Right-click → Add comment, Mark absent, View history
- Column header click → Sort, Statistics (mean, median, range)
- Summary row at bottom: Class average per assessment
- Export to Excel/CSV
- Print-friendly view

**Student Grade Detail (click row)**:
- Overall grade trend (line chart)
- All assessments with scores, percentages
- Teacher comments
- Attendance correlation

#### Attendance (Teacher)

**Layout**: Two views
**Quick Take**:
- Select class + date → Grid of student photos/names with toggle (Present/Absent/Late)
- Bulk mark: All present, then mark exceptions
- Submit → Instant save with confirmation

**History View**:
- Calendar view showing taken attendance days (green dot = complete, amber = partial)
- Click date → View/edit that day's record
- Statistics: % attendance per student (color coded)

---

### 3.5 Student Portal

**Layout**: Clean, focused, minimal distractions
**Sidebar**:
- Dashboard
- My Courses
- Assignments
- Assessments
- Grades
- Timetable
- Attendance
- Resources
- Messages
- Calendar

#### Dashboard

**Layout**: Card-based welcome + tasks
**Widgets**:
- **Welcome**: "Good morning, [Name]" + today's schedule
- **Due Soon**: Horizontal scroll or list of assignments due this week with countdown
- **Recent Grades**: Latest returned grades with sparkline trend
- **Announcements**: Cards from teachers/institution (latest 3)
- **Quick Stats**: Attendance %, Overall grade average, Completed assignments this term

#### My Courses

**Layout**: Grid of course cards
**Course Card**:
- Subject icon/color
- Subject name
- Teacher name + avatar
- Progress bar (% of content completed)
- Next item label ("Continue: Chapter 3 - Photosynthesis")
- "Continue" button

**Course Detail**:
- Header: Subject, Teacher, Class
- Tab: Content (module/lesson tree), Assignments, Quizzes, Announcements, People
- Content tree: Checkmarks for completed lessons, lock icon for unavailable

#### Assignments

**Layout**: Filterable list
**Tabs**: Pending, Submitted, Graded, All
**Assignment Row**:
- Color border (green=graded, amber=pending, red=overdue)
- Title + Course name
- Due date with countdown
- Status badge
- Action button (Start/View submission/View grade)

**Submit Assignment**:
- Assignment details (instructions, rubric, attachments)
- Text editor (for written responses)
- File upload zone
- Submit button with confirmation modal ("You won't be able to edit after submission")
- Save Draft option

#### Grades

**Layout**: Overview + detail
**Overview**:
- Overall average (big number) with trend
- Subject breakdown (bar chart or radar chart)
- Recent assessments list

**Subject Detail**:
- All assessments in that subject
- Score, max score, percentage, grade letter, class average comparison
- Teacher feedback (collapsible)

---

### 3.6 Parent Portal

**Layout**: Simplified dashboard focused on their children
**Onboarding**: Must link to student(s) via invitation code or admin assignment
**Sidebar**:
- Dashboard
- My Children
- Academic Progress
- Attendance
- Fees
- Communication
- Reports

#### Dashboard

**Layout**: Child selector (if multiple children) + unified or per-child view
**Widgets**:
- **Child Cards**: Photo, name, class, today's attendance status, quick links
- **Recent Updates**: Notifications about grades, attendance alerts, announcements
- **Fee Alerts**: Outstanding amounts with due dates
- **Upcoming**: Parent-teacher meetings, exams, events

#### Academic Progress

**Layout**: Tabbed by child
**Tabs per Child**:
- **Overview**: Current grades by subject, attendance %, behavioral notes
- **Grades**: Same view as student grades (read-only)
- **Attendance**: Calendar view (green=present, red=absent, amber=late) + monthly stats
- **Assessments**: Upcoming exams, recent results

---

### 3.7 Shared Components Across All Portals

#### Notifications Panel

**Trigger**: Bell icon in top navigation with badge count
**Panel**: Slide-out from right, width 380px
**Sections**:
- Tabs: All, Unread, Mentions
- List: Icon + Title + Message preview + Timestamp
- Actions: Mark all read, Settings (notification preferences)
- Empty state: "No notifications" with illustration

#### User Profile Menu

**Trigger**: Avatar in top-right corner
**Dropdown**:
- User info (avatar, name, email, role badge)
- Divider
- Profile settings
- Institution switcher (if multi-tenant user)
- Theme toggle (Light/Dark/System)
- Language selector
- Divider
- Help & Support
- Sign out

#### Global Search

**Trigger**: Cmd/Ctrl + K or search icon
**Modal**: Centered, max-w-2xl, command palette style
**Sections**:
- Recent searches
- Suggestions: Courses, Students, Assignments, Messages
- Results grouped by category with icons
- Keyboard navigation (arrow keys + enter)

#### Date/Time Display

- Absolute: "June 8, 2026" for distant dates
- Relative: "2 hours ago", "Due in 3 days" for recent/near dates
- Full: "Jun 8, 2026 at 2:30 PM" for precise context

---

## 4. Responsive Behavior

### 4.1 Breakpoints

```
├── sm: 640px   - Small tablets, large phones
├── md: 768px   - Tablets
├── lg: 1024px  - Small laptops
├── xl: 1280px  - Desktops
├── 2xl: 1536px - Large desktops
```

### 4.2 Layout Adaptations

**Sidebar**:
- < 1024px: Collapse to hamburger menu or bottom sheet
- 1024px+: Full sidebar, collapsible to icon-only

**Tables**:
- Desktop: Full table with all columns
- Tablet: Priority columns only, expandable rows for details
- Mobile: Card list instead of table (each row becomes a card)

**Forms**:
- Mobile: Single column, full-width inputs
- Tablet: Two columns for related fields (name fields, date ranges)
- Desktop: Three columns where logical, inline actions

**Dashboard Grid**:
- Mobile: 1 column
- Tablet: 2 columns
- Desktop: 3-4 columns depending on widget importance

### 4.3 Touch Targets

All interactive elements: minimum **44px** tap target
Button spacing: minimum **8px** between adjacent touch targets

---

## 5. Accessibility Requirements

### 5.1 Standards

- WCAG 2.1 Level AA compliance
- Section 508 compliant (for US institutions)

### 5.2 Specific Requirements

**Keyboard Navigation**:
- All features accessible without mouse
- Tab order follows visual flow
- Focus indicators visible (ring-2 ring-blue-500 ring-offset-2)
- Skip links for main content
- Modal focus trapping

**Screen Readers**:
- Semantic HTML (nav, main, article, aside)
- ARIA labels where icon-only buttons exist
- Live regions for toast notifications and loading states
- Table headers properly associated with cells
- Form labels explicitly linked to inputs

**Visual**:
- Color not the only indicator of status (icons + text + shape)
- Minimum contrast ratio: 4.5:1 for text, 3:1 for UI components
- Text can be resized to 200% without breaking layout
- Reduced motion support (`prefers-reduced-motion`)

**Cognitive**:
- Consistent navigation and labeling
- Error prevention (confirmation for destructive actions)
- Clear error messages with suggested actions
- Adequate time limits (or extendable)

---

## 6. Interaction Patterns

### 6.1 Data Operations

**Create**: Modal form or full page (for complex). Optimistic UI where possible.
**Read**: Table/Grid → Detail drawer or page. Breadcrumbs for nested navigation.
**Update**: Inline edit (simple) or modal (complex). Save indicator.
**Delete**: Confirmation modal with consequence explanation. Soft delete = "Archive" language.

### 6.2 Loading States

- **Initial Load**: Skeleton screens matching content shape (never generic spinner)
- **Action Loading**: Button spinner, input disabled, overlay for sections
- **Background Loading**: Subtle progress indicator, toast on completion
- **Infinite Scroll**: Skeleton row at bottom during fetch

### 6.3 Empty States

Every list/table has an empty state:
- Illustration (custom, not generic)
- Contextual message ("No assignments yet. Create your first assignment.")
- CTA button if user has permission to create

### 6.4 Error States

- **Form Errors**: Inline under fields, scroll to first error
- **Page Errors**: Error boundary with "Something went wrong" + retry button + report link
- **Network Errors**: Toast + auto-retry with exponential backoff
- **Permission Errors**: "You don't have access" page with explanation and contact admin link

### 6.5 Feedback Patterns

- **Success**: Toast notification, green check icon, brief message
- **Warning**: Amber toast, no auto-dismiss for important warnings
- **Error**: Red toast, persistent until dismissed for critical errors
- **Info**: Blue toast for background updates
- **Progress**: Progress bar or step indicator for multi-step operations

---

## 7. Animation & Motion

**Principle**: Purposeful, subtle, fast. Never decorative-only.

**Defaults**:
- **Page transitions**: Fade 150ms (no slide, reduces motion sickness)
- **Modal/Drawer**: Slide in 200ms + overlay fade
- **Button hover**: Background color 150ms
- **List items**: Staggered fade-in 50ms per item (max 300ms total)
- **Skeleton**: Pulse animation 2s infinite
- **Toast**: Slide in 200ms, fade out 150ms

**Motion Preferences**:
- Respect `prefers-reduced-motion: reduce` — disable all animations

---

## 8. Iconography

**Library**: Lucide React
**Style**: Outlined, 1.5px stroke, 20x20px default, 16x16px compact, 24x24px prominent
**Color**: Inherit text color (currentColor)
**States**:
- Active: Fill variant or brand color
- Disabled: Slate 400

---

## 9. Design Tokens (Tailwind Config)

```javascript
// tailwind.config.js extensions
{
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eff6ff', 100: '#dbeafe', 200: '#bfdbfe', 300: '#93c5fd',
          400: '#60a5fa', 500: '#3b82f6', 600: '#2563eb', 700: '#1d4ed8',
          800: '#1e40af', 900: '#1e3a8a',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      animation: {
        'fade-in': 'fadeIn 150ms ease-out',
        'slide-in': 'slideIn 200ms ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideIn: {
          '0%': { transform: 'translateX(100%)' },
          '100%': { transform: 'translateX(0)' },
        },
      },
    },
  },
}
```

---

## 10. Page Inventory Summary

| Portal | Page Count | Primary User |
|--------|-----------|--------------|
| Public | 7 | Prospective customers |
| Super Admin | 9 | Platform administrators |
| Institution Admin | 15+ | School principals, registrars |
| Teacher | 10+ | Teachers, instructors |
| Student | 10+ | Students, learners |
| Parent | 7+ | Parents, guardians |

**Total Unique Screens**: ~60+ pages + ~40+ modals/drawers

---

*Document Version*: 1.0
*Status*: UI/UX Design Plan - Pending Approval
*Next Step*: Upon approval, proceed to Phase 3 (Database Design)
