# GroundOps
## Product Requirements Document, System Architecture & Devin Implementation Playbook

**Version:** 1.0  
**Product status:** Pre-development  
**Product type:** Open-source community operations platform  
**Initial pilot:** Vertex Ground  
**Target users:** Developer communities, technology ecosystems, student developer clubs, hackathon organizers, community managers and ecosystem teams.

---

# PART 1 — PRODUCT REQUIREMENTS DOCUMENT

## 1. Product vision

GroundOps is an open-source, modular community operations platform that helps organizations manage members, events, programs, partnerships, sponsorships, engagement and impact reporting through one unified workspace.

Today, community managers frequently rely on disconnected tools:

- Google Forms for registration.
- Google Sheets for attendee tracking.
- WhatsApp and Telegram for communication.
- Luma or Eventbrite for event registrations.
- Notion for internal documentation.
- Manual spreadsheets for sponsor reporting.
- Multiple dashboards for measuring community growth.

GroundOps brings these operations together.

### Vision statement

To become the infrastructure layer that powers how developer communities are built, managed, measured and scaled globally.

### Mission

Give every community organizer access to professional-grade operational tools without requiring a large team, expensive software or technical expertise.

## 2. Problem statement

GroundOps addresses six major operational problems:

| Problem | GroundOps solution |
|---|---|
| Fragmented tools | One centralized workspace |
| Poor member records | Community CRM |
| Difficult event management | Event lifecycle management |
| Inaccurate attendance | QR-based check-in |
| Weak sponsor reporting | Automated impact reports |
| Limited engagement visibility | Community analytics |

## 3. Product objectives

The platform must:

1. Support multiple independent organizations.
2. Allow each organization to manage multiple communities.
3. Provide complete event management.
4. Provide member registration and relationship management.
5. Support QR-based attendee check-in.
6. Track community activities and engagement.
7. Manage partnerships and sponsorships.
8. Generate event and organizational impact reports.
9. Provide analytics across communities and programs.
10. Support self-hosted deployments.
11. Allow third-party integrations through APIs and webhooks.
12. Maintain strong security and organization-level data isolation.

### Success metrics

The following are initial product targets, not existing performance claims.

| Metric | Initial target |
|---|---:|
| Event creation | Under 3 minutes |
| QR check-in | Under 3 seconds per attendee |
| Event attendance reporting | Under 1 minute |
| Dashboard initial load | Under 2.5 seconds under normal conditions |
| Test coverage | Critical workflows covered by automated tests |
| Organization isolation | Zero unauthorized cross-organization access |
| Self-hosted deployment | Documented deployment with Docker |

## 4. Target users and personas

### Persona A: Community founder

Needs:
- Manage the entire organization.
- Track community growth.
- Manage multiple cities or chapters.
- View performance across all activities.
- Monitor partnerships and sponsorships.

### Persona B: Community manager

Needs:
- Manage members.
- Organize events.
- Track participation.
- Communicate with members.
- Generate reports.

### Persona C: Event organizer

Needs:
- Publish events.
- Manage registration.
- Export attendee lists.
- Scan QR codes.
- Monitor attendance.

### Persona D: Chapter lead

Needs:
- Manage their assigned location.
- Organize local activities.
- Track local members.
- Report chapter performance.

### Persona E: Sponsor or ecosystem partner

Needs:
- Understand sponsored activities.
- View agreed deliverables.
- Access relevant event reports.
- Measure sponsorship impact.

### Persona F: Community member

Needs:
- Discover events.
- Register for programs.
- Manage their profile.
- Access their event history.
- Receive event updates.

## 5. Product modules

GroundOps will consist of twelve major modules.

### Module 1: Organization management

Each organization receives its own workspace.

Features:
- Organization registration.
- Organization profile and branding.
- Organization settings.
- Multiple communities.
- Multiple chapters and locations.
- Organization-level analytics.
- Member invitations.
- Team and role management.
- Workspace configuration.

### Module 2: Community CRM

A centralized database of community members.

Features:
- Member profiles.
- Custom profile fields.
- Skills and interests.
- Country and city.
- Social links.
- Member tags.
- Membership status.
- Join date.
- Activity history.
- Event participation history.
- Member segmentation.
- CSV import and export.
- Duplicate detection.
- Consent and communication preferences.

Important: Personal demographic data should be optional, transparently collected and subject to appropriate access controls.

### Module 3: Event management

The core module of GroundOps.

Features:
- Create and edit events.
- Draft, published, cancelled and completed states.
- Event categories.
- Physical, virtual and hybrid events.
- Venue and online meeting information.
- Event registration pages.
- Registration limits.
- Custom registration questions.
- Registration approval.
- Waitlists.
- Registration confirmation.
- QR ticket generation.
- Attendee exports.
- Event organizers.
- Event collaborators.
- Event images and banners.
- Event-specific analytics.

Event types:
- Workshops.
- Meetups.
- Hackathons.
- Conferences.
- Webinars.
- Bootcamps.
- Developer challenges.
- Community hangouts.

### Module 4: Registration and ticketing

Features:
- Public registration pages.
- Free and paid ticket types.
- Multiple ticket categories.
- Registration limits.
- Registration status tracking.
- Waitlist management.
- Attendee cancellation.
- Check-in eligibility.
- Confirmation emails.
- QR ticket generation.
- Ticket verification.

For paid events, payment providers should be pluggable rather than hardcoded.

### Module 5: QR check-in system

Features:
- Unique QR code per registration.
- Browser-based scanning.
- Mobile-friendly scanner.
- Manual attendee lookup.
- Duplicate check-in prevention.
- Check-in timestamps.
- Check-in operator tracking.
- Attendance corrections with audit logs.
- Check-in statistics.

Advanced feature:
- Offline-capable check-in PWA with locally cached, securely verifiable event tickets and later synchronization.

Offline check-in must be designed carefully to prevent replay and duplicate attendance. It should not simply trust arbitrary QR contents.

### Module 6: Community engagement

Features:
- Member activity timeline.
- Event participation history.
- Program participation.
- Engagement scoring.
- Member segmentation.
- Active and inactive member tracking.
- Community growth trends.
- Member retention analysis.

Engagement scores should be transparent and configurable. The platform should not present a score as an objective measure of a person's value.

### Module 7: Programs and initiatives

Features:
- Create programs.
- Create cohorts.
- Manage applications.
- Track participants.
- Manage program milestones.
- Assign mentors.
- Track completion.
- Record outcomes.
- Generate program reports.

Examples:
- Developer fellowship.
- Ambassador program.
- Campus ambassador program.
- Builder bootcamp.
- Hackathon incubation.
- Mentorship program.

### Module 8: Partnerships and sponsorships

Features:
- Partner profiles.
- Sponsor profiles.
- Contact information.
- Partnership status.
- Sponsorship amount and currency.
- Sponsorship agreements.
- Deliverables.
- Deliverable status.
- Associated events.
- Sponsor visibility tracking.
- Partnership history.
- Sponsor reports.

Deliverable examples:
- Logo placement.
- Speaking opportunity.
- Workshop session.
- Developer credits.
- Merchandise.
- Community activation.
- Social media promotion.

Sensitive financial information must be visible only to authorized roles.

### Module 9: Analytics and insights

Organization dashboard:
- Total registered members.
- Active members.
- New members.
- Total events.
- Total registrations.
- Total attendance.
- Attendance rate.
- Community growth.
- Event performance.
- Chapter performance.
- Program performance.
- Sponsorship overview.

Event dashboard:
- Registrations over time.
- Attendance rate.
- No-show rate.
- Ticket distribution.
- Registration sources.
- Location distribution where voluntarily collected.
- Event feedback.

Chapter dashboard:
- Member growth.
- Events hosted.
- Total attendance.
- Active members.
- Program participation.

### Module 10: Impact report generator

This is one of GroundOps' most important differentiators.

The system should generate professional reports from verified operational data.

Report types:
- Event impact report.
- Monthly community report.
- Quarterly ecosystem report.
- Annual community report.
- Program impact report.
- Sponsor-specific report.

Example report structure:

1. Event overview.
2. Event objectives.
3. Event date and location.
4. Registration figures.
5. Actual attendance.
6. Attendance rate.
7. Participant profile statistics where collected with consent.
8. Activities delivered.
9. Sponsors and partners.
10. Sponsor deliverables fulfilled.
11. Feedback and outcomes.
12. Photographs and supporting evidence.
13. Recommendations and next steps.

Export formats:
- PDF.
- CSV.
- Printable web report.

AI-assisted report writing can be introduced later. AI-generated statements must be grounded in the underlying records and clearly distinguish verified metrics from generated commentary.

### Module 11: Communication and notifications

Features:
- Email notifications.
- Registration confirmations.
- Event reminders.
- Event updates.
- Program announcements.
- Member notifications.
- Admin notifications.
- Notification preferences.

Future integrations:
- WhatsApp Business API.
- Telegram bots.
- Discord.
- Slack.

Communication providers must be configurable and optional.

### Module 12: Developer and integration platform

Because GroundOps is open-source, developers should be able to extend it.

Features:
- REST API.
- API keys.
- Webhooks.
- Integration management.
- Developer documentation.
- Event callbacks.
- External registration integrations.
- Import/export APIs.
- Plugin architecture.

Webhook events may include:

`organization.created`

`member.created`

`event.published`

`registration.created`

`registration.cancelled`

`attendee.checked_in`

`program.completed`

`sponsorship.deliverable.completed`

Webhook delivery must include signatures, retry handling, timestamps and idempotency support.

---

# PART 2 — USER JOURNEYS

## Journey 1: Organization onboarding

1. User visits GroundOps.
2. User selects Create Organization.
3. User registers an account.
4. User verifies their email.
5. User enters organization name.
6. User selects organization type.
7. User adds logo and description.
8. User creates the first community.
9. User invites team members.
10. User reaches the organization dashboard.

Expected result: A fully initialized organization workspace.

## Journey 2: Creating an event

1. Organizer opens Events.
2. Selects Create Event.
3. Adds event title and description.
4. Selects event type.
5. Adds date, time and timezone.
6. Adds venue or virtual meeting link.
7. Configures registration settings.
8. Adds registration questions.
9. Sets capacity.
10. Adds event image.
11. Previews event page.
12. Publishes event.

Expected result: A public event page with working registration.

## Journey 3: Attendee registration

1. Visitor opens event page.
2. Reviews event information.
3. Selects Register.
4. Completes registration.
5. Receives confirmation.
6. Receives a unique QR ticket.
7. Registration appears in the organizer dashboard.

Expected result: A verified registration record associated with the correct organization and event.

## Journey 4: Event check-in

1. Organizer opens the event check-in interface.
2. Selects the correct event.
3. Grants camera permission.
4. Scans attendee QR code.
5. System validates the ticket.
6. System checks whether it has already been used.
7. Valid registration is marked checked in.
8. Organizer sees confirmation.
9. Attendance dashboard updates.

Expected result: Accurate attendance records without duplicate check-ins.

## Journey 5: Post-event reporting

1. Organizer completes an event.
2. Opens event analytics.
3. Reviews registration and attendance figures.
4. Adds event outcomes and feedback.
5. Adds photos and supporting evidence.
6. Reviews sponsor deliverables.
7. Generates an impact report.
8. Exports the report as PDF.

Expected result: A professional report based on actual event records.

## Journey 6: Chapter management

1. Organization owner creates a chapter.
2. Assigns a chapter lead.
3. Chapter lead receives an invitation.
4. Chapter lead accepts.
5. Chapter lead manages assigned members.
6. Chapter lead organizes local events.
7. Organization owner reviews chapter performance.

Expected result: Centralized management with appropriate local autonomy.

## Journey 7: Sponsor management

1. Organization administrator creates a sponsor record.
2. Adds sponsorship details.
3. Creates a sponsorship agreement record.
4. Defines deliverables.
5. Links sponsor to an event or program.
6. Assigns responsible team members.
7. Tracks deliverable completion.
8. Generates sponsor-specific report.

Expected result: Clear visibility into partnership obligations and outcomes.

---

# PART 3 — INFORMATION ARCHITECTURE

## Main navigation

**Workspace selector**

- Organization selector.
- Community selector.
- User profile.
- Notifications.

**Primary sidebar**

1. Overview
2. Communities
3. Members
4. Events
5. Programs
6. Partnerships
7. Analytics
8. Reports
9. Team
10. Integrations
11. Settings

## Recommended page structure

| Page | Main content |
|---|---|
| Overview | KPIs, trends, upcoming events |
| Communities | Community list and management |
| Members | CRM, filters, member profiles |
| Events | Event listing and calendar |
| Event detail | Overview, registrations, check-in, analytics |
| Programs | Programs and cohort management |
| Partnerships | Partners, sponsors, deliverables |
| Analytics | Organization-wide insights |
| Reports | Report generation and history |
| Team | Users, roles, permissions |
| Integrations | APIs, webhooks, providers |
| Settings | Organization, security and branding |

## Design direction

GroundOps should feel like a serious developer-focused SaaS product.

Visual principles:
- Clean and modern.
- Strong information hierarchy.
- Minimal visual clutter.
- Excellent desktop experience.
- Responsive mobile experience.
- Accessible colors and contrast.
- Consistent spacing and typography.
- Data-heavy dashboards that remain readable.

Suggested palette:
- Deep navy: `#101828`
- Primary blue: `#3867F5`
- Background: `#F8FAFC`
- Surface: `#FFFFFF`
- Text: `#101828`
- Muted text: `#667085`
- Success: `#16A34A`
- Warning: `#F59E0B`

Support light and dark modes.

---

# PART 4 — TECHNICAL ARCHITECTURE

## 1. Recommended technology stack

The stack should balance production readiness, open-source licensing, maintainability and ease of self-hosting.

| Layer | Technology |
|---|---|
| Frontend | Next.js App Router |
| Language | TypeScript strict mode |
| UI | Tailwind CSS |
| Components | shadcn/ui |
| Database | PostgreSQL |
| ORM | Drizzle ORM |
| Authentication | Better Auth |
| Validation | Zod |
| File storage | S3-compatible storage |
| Cache | Redis, optional |
| Background jobs | BullMQ with Redis |
| Email | Resend adapter / SMTP adapter |
| Charts | Recharts |
| QR generation | QRCode library |
| QR scanning | Browser camera scanning library |
| Testing | Vitest and Playwright |
| Documentation | Markdown / MDX |
| Deployment | Docker |
| CI/CD | GitHub Actions |
| Monitoring | Sentry-compatible integration |

**Important architectural decision:** Use standard PostgreSQL as the foundation rather than making the entire product dependent on a proprietary hosted platform.

This makes GroundOps easier to self-host and gives developers more deployment options.

Supabase can still be supported as an optional deployment configuration or managed PostgreSQL/auth integration, but the core architecture should not require it.

## 2. Architecture overview

```text
                    GROUNDOPS
                        |
                 Next.js Application
                        |
             Application / API Layer
                        |
        +---------------+---------------+
        |               |               |
   Auth & RBAC      Business Logic    Validation
        |               |               |
        +---------------+---------------+
                        |
                 Data Access Layer
                        |
                 PostgreSQL DB
                        |
        +---------------+---------------+
        |               |               |
    File Storage     Redis          Audit Logs
        |               |
      S3 API       Background Jobs
                        |
              Notification Workers
                        |
        +---------------+---------------+
        |               |               |
      Email          Webhooks       Integrations
```

## 3. Application structure

Use a modular monolith for the initial production architecture.

Do not begin with microservices. They would increase deployment and maintenance complexity without providing sufficient initial value.

Suggested structure:

```text
groundops/
├── apps/
│   └── web/
│       ├── app/
│       ├── components/
│       ├── features/
│       ├── hooks/
│       └── lib/
│
├── packages/
│   ├── database/
│   ├── auth/
│   ├── permissions/
│   ├── validation/
│   ├── email/
│   ├── storage/
│   ├── analytics/
│   └── shared/
│
├── workers/
│   └── notifications/
│
├── drizzle/
│   └── migrations/
│
├── docs/
├── tests/
├── scripts/
├── docker/
├── docker-compose.yml
├── .env.example
└── README.md
```

Organize each feature into independently maintainable modules.

For example:

```text
features/
└── events/
    ├── actions/
    ├── components/
    ├── schemas/
    ├── services/
    ├── queries/
    ├── types/
    └── tests/
```

## 4. Multi-tenancy

GroundOps must support multiple organizations on a shared installation.

An organization must not access another organization's private data.

Every organization-owned database record must have an `organization_id`, either directly or through an explicitly enforced parent relationship.

Authorization must be enforced on the server, not just in the interface.

Core principles:
- Every request must resolve an authenticated user.
- Every organization operation must verify membership.
- Every resource operation must verify organization ownership.
- Every role must have explicit permissions.
- Organization switching must revalidate access.
- Database constraints must protect data relationships.
- Sensitive actions must be audited.

Use database row-level security as an additional protection layer where practical, alongside application-level authorization. Never assume that hiding a button is sufficient security.

---

# PART 5 — DATABASE DESIGN

Use PostgreSQL with UUID primary keys.

General conventions:
- `id`: UUID primary key.
- `created_at`: timestamptz.
- `updated_at`: timestamptz.
- `deleted_at`: nullable timestamp where soft deletion is appropriate.
- `organization_id`: organization ownership.
- Foreign keys for relational integrity.
- Indexes on common filtering and lookup fields.

Use UTC for stored timestamps and retain the event's IANA timezone, such as `Africa/Lagos`, for correct scheduling and display.

## A. Identity and organization tables

### 1. users

| Column | Type |
|---|---|
| id | UUID PK |
| name | TEXT |
| email | TEXT UNIQUE |
| email_verified_at | TIMESTAMPTZ |
| avatar_url | TEXT |
| created_at | TIMESTAMPTZ |
| updated_at | TIMESTAMPTZ |

Authentication-specific tables should follow the selected Better Auth schema and must not be duplicated unnecessarily.

### 2. organizations

| Column | Type |
|---|---|
| id | UUID PK |
| name | TEXT |
| slug | TEXT UNIQUE |
| description | TEXT |
| logo_url | TEXT |
| website | TEXT |
| country | TEXT |
| timezone | TEXT |
| settings | JSONB |
| created_at | TIMESTAMPTZ |
| updated_at | TIMESTAMPTZ |

### 3. organization_members

| Column | Type |
|---|---|
| id | UUID PK |
| organization_id | UUID FK |
| user_id | UUID FK |
| role_id | UUID FK |
| status | TEXT |
| joined_at | TIMESTAMPTZ |

Unique constraint: `(organization_id, user_id)`.

### 4. roles

| Column | Type |
|---|---|
| id | UUID PK |
| organization_id | UUID nullable |
| name | TEXT |
| description | TEXT |
| is_system | BOOLEAN |

### 5. permissions

| Column | Type |
|---|---|
| id | UUID PK |
| key | TEXT UNIQUE |
| description | TEXT |

### 6. role_permissions

| Column | Type |
|---|---|
| role_id | UUID FK |
| permission_id | UUID FK |

### 7. invitations

| Column | Type |
|---|---|
| id | UUID PK |
| organization_id | UUID FK |
| email | TEXT |
| role_id | UUID FK |
| token_hash | TEXT |
| expires_at | TIMESTAMPTZ |
| accepted_at | TIMESTAMPTZ |
| invited_by | UUID FK |

Never store raw invitation tokens.

## B. Community tables

### 8. communities

| Column | Type |
|---|---|
| id | UUID PK |
| organization_id | UUID FK |
| name | TEXT |
| slug | TEXT |
| description | TEXT |
| logo_url | TEXT |
| visibility | TEXT |
| status | TEXT |
| created_at | TIMESTAMPTZ |

### 9. chapters

| Column | Type |
|---|---|
| id | UUID PK |
| organization_id | UUID FK |
| community_id | UUID FK |
| name | TEXT |
| city | TEXT |
| country | TEXT |
| timezone | TEXT |
| lead_user_id | UUID FK |
| status | TEXT |

### 10. members

| Column | Type |
|---|---|
| id | UUID PK |
| organization_id | UUID FK |
| user_id | UUID nullable FK |
| email | TEXT |
| first_name | TEXT |
| last_name | TEXT |
| bio | TEXT |
| country | TEXT |
| city | TEXT |
| avatar_url | TEXT |
| status | TEXT |
| joined_at | TIMESTAMPTZ |
| metadata | JSONB |

A member record can exist without a platform login. Enforce a sensible identity and deduplication policy for imported records.

### 11. community_memberships

| Column | Type |
|---|---|
| id | UUID PK |
| organization_id | UUID FK |
| community_id | UUID FK |
| member_id | UUID FK |
| chapter_id | UUID nullable FK |
| membership_status | TEXT |
| joined_at | TIMESTAMPTZ |

Unique constraint: `(community_id, member_id)`.

### 12. member_tags

| Column | Type |
|---|---|
| id | UUID PK |
| organization_id | UUID FK |
| name | TEXT |
| color | TEXT |

### 13. member_tag_assignments

| Column | Type |
|---|---|
| member_id | UUID FK |
| tag_id | UUID FK |

## C. Event and registration tables

### 14. events

| Column | Type |
|---|---|
| id | UUID PK |
| organization_id | UUID FK |
| community_id | UUID FK |
| chapter_id | UUID nullable FK |
| title | TEXT |
| slug | TEXT |
| description | TEXT |
| event_type | TEXT |
| format | TEXT |
| status | TEXT |
| starts_at | TIMESTAMPTZ |
| ends_at | TIMESTAMPTZ |
| timezone | TEXT |
| venue_name | TEXT |
| venue_address | TEXT |
| virtual_url | TEXT |
| capacity | INTEGER |
| cover_image_url | TEXT |
| published_at | TIMESTAMPTZ |
| created_by | UUID FK |

### 15. event_ticket_types

| Column | Type |
|---|---|
| id | UUID PK |
| organization_id | UUID FK |
| event_id | UUID FK |
| name | TEXT |
| price_minor | BIGINT |
| currency | VARCHAR(3) |
| quantity | INTEGER |
| sales_start | TIMESTAMPTZ |
| sales_end | TIMESTAMPTZ |

Store money in integer minor units, never floating-point values.

### 16. registrations

| Column | Type |
|---|---|
| id | UUID PK |
| organization_id | UUID FK |
| event_id | UUID FK |
| ticket_type_id | UUID nullable FK |
| member_id | UUID nullable FK |
| attendee_name | TEXT |
| attendee_email | TEXT |
| status | TEXT |
| registration_source | TEXT |
| registered_at | TIMESTAMPTZ |
| checked_in_at | TIMESTAMPTZ |
| cancelled_at | TIMESTAMPTZ |

### 17. event_questions

| Column | Type |
|---|---|
| id | UUID PK |
| organization_id | UUID FK |
| event_id | UUID FK |
| question | TEXT |
| field_type | TEXT |
| options | JSONB |
| required | BOOLEAN |
| position | INTEGER |

### 18. registration_answers

| Column | Type |
|---|---|
| id | UUID PK |
| organization_id | UUID FK |
| registration_id | UUID FK |
| question_id | UUID FK |
| answer | JSONB |

### 19. tickets

| Column | Type |
|---|---|
| id | UUID PK |
| organization_id | UUID FK |
| registration_id | UUID FK |
| token_hash | TEXT UNIQUE |
| status | TEXT |
| issued_at | TIMESTAMPTZ |
| revoked_at | TIMESTAMPTZ |

QR codes should contain opaque, non-sensitive ticket references or securely signed ticket payloads, not personal information.

### 20. check_ins

| Column | Type |
|---|---|
| id | UUID PK |
| organization_id | UUID FK |
| event_id | UUID FK |
| registration_id | UUID FK |
| checked_in_by | UUID FK |
| checked_in_at | TIMESTAMPTZ |
| method | TEXT |
| device_reference | TEXT nullable |

Enforce one successful active check-in per registration and event. Use database transactions or atomic operations to prevent simultaneous duplicate scans.

## D. Programs and partnerships tables

### 21. programs

| Column | Type |
|---|---|
| id | UUID PK |
| organization_id | UUID FK |
| community_id | UUID nullable FK |
| name | TEXT |
| description | TEXT |
| program_type | TEXT |
| status | TEXT |
| starts_at | TIMESTAMPTZ |
| ends_at | TIMESTAMPTZ |

### 22. cohorts

| Column | Type |
|---|---|
| id | UUID PK |
| organization_id | UUID FK |
| program_id | UUID FK |
| name | TEXT |
| starts_at | TIMESTAMPTZ |
| ends_at | TIMESTAMPTZ |
| status | TEXT |

### 23. program_participants

| Column | Type |
|---|---|
| id | UUID PK |
| organization_id | UUID FK |
| program_id | UUID FK |
| cohort_id | UUID nullable FK |
| member_id | UUID FK |
| status | TEXT |
| enrolled_at | TIMESTAMPTZ |
| completed_at | TIMESTAMPTZ |

### 24. partners

| Column | Type |
|---|---|
| id | UUID PK |
| organization_id | UUID FK |
| name | TEXT |
| partner_type | TEXT |
| website | TEXT |
| description | TEXT |
| contact_name | TEXT |
| contact_email | TEXT |
| status | TEXT |

### 25. sponsorships

| Column | Type |
|---|---|
| id | UUID PK |
| organization_id | UUID FK |
| partner_id | UUID FK |
| event_id | UUID nullable FK |
| program_id | UUID nullable FK |
| amount_minor | BIGINT |
| currency | VARCHAR(3) |
| sponsorship_type | TEXT |
| status | TEXT |
| agreement_reference | TEXT |
| starts_at | TIMESTAMPTZ |
| ends_at | TIMESTAMPTZ |

### 26. sponsorship_deliverables

| Column | Type |
|---|---|
| id | UUID PK |
| organization_id | UUID FK |
| sponsorship_id | UUID FK |
| title | TEXT |
| description | TEXT |
| due_at | TIMESTAMPTZ |
| status | TEXT |
| completed_at | TIMESTAMPTZ |
| evidence_url | TEXT |

## E. Analytics, reporting and platform tables

### 27. member_activities

| Column | Type |
|---|---|
| id | UUID PK |
| organization_id | UUID FK |
| member_id | UUID FK |
| activity_type | TEXT |
| reference_type | TEXT |
| reference_id | UUID |
| occurred_at | TIMESTAMPTZ |
| metadata | JSONB |

### 28. event_feedback

| Column | Type |
|---|---|
| id | UUID PK |
| organization_id | UUID FK |
| event_id | UUID FK |
| registration_id | UUID FK |
| rating | INTEGER |
| feedback | TEXT |
| submitted_at | TIMESTAMPTZ |

### 29. reports

| Column | Type |
|---|---|
| id | UUID PK |
| organization_id | UUID FK |
| report_type | TEXT |
| title | TEXT |
| filters | JSONB |
| file_url | TEXT |
| generated_by | UUID FK |
| generated_at | TIMESTAMPTZ |

### 30. notifications

| Column | Type |
|---|---|
| id | UUID PK |
| organization_id | UUID FK |
| user_id | UUID nullable FK |
| member_id | UUID nullable FK |
| notification_type | TEXT |
| subject | TEXT |
| content | TEXT |
| status | TEXT |
| sent_at | TIMESTAMPTZ |

### 31. integrations

| Column | Type |
|---|---|
| id | UUID PK |
| organization_id | UUID FK |
| provider | TEXT |
| configuration | JSONB |
| status | TEXT |
| created_at | TIMESTAMPTZ |

Credentials and secrets must be encrypted or held by a dedicated secret-management mechanism. Never expose them in client responses.

### 32. webhooks

| Column | Type |
|---|---|
| id | UUID PK |
| organization_id | UUID FK |
| endpoint_url | TEXT |
| secret_hash | TEXT |
| subscribed_events | TEXT[] |
| status | TEXT |

### 33. webhook_deliveries

| Column | Type |
|---|---|
| id | UUID PK |
| organization_id | UUID FK |
| webhook_id | UUID FK |
| event_type | TEXT |
| payload | JSONB |
| status | TEXT |
| attempts | INTEGER |
| next_attempt_at | TIMESTAMPTZ |
| delivered_at | TIMESTAMPTZ |

### 34. audit_logs

| Column | Type |
|---|---|
| id | UUID PK |
| organization_id | UUID FK |
| actor_user_id | UUID nullable FK |
| action | TEXT |
| resource_type | TEXT |
| resource_id | UUID |
| changes | JSONB |
| ip_address | INET nullable |
| created_at | TIMESTAMPTZ |

Audit logs must be append-only for ordinary application users.

### 35. idempotency_keys

| Column | Type |
|---|---|
| id | UUID PK |
| organization_id | UUID FK |
| idempotency_key | TEXT |
| request_hash | TEXT |
| response_reference | JSONB |
| expires_at | TIMESTAMPTZ |

Use this for safe retries of sensitive operations such as registrations, payments and webhook processing.

## Database relationship overview

```text
USERS
  |
  +---- ORGANIZATION_MEMBERS ---- ORGANIZATIONS
                                      |
                    +-----------------+----------------+
                    |                 |                |
                COMMUNITIES        EVENTS          PARTNERS
                    |                 |                |
                 CHAPTERS        REGISTRATIONS     SPONSORSHIPS
                    |                 |                |
                  MEMBERS          TICKETS         DELIVERABLES
                    |                 |
              MEMBERSHIPS          CHECK_INS

ORGANIZATIONS
    |
    +---- PROGRAMS ---- COHORTS ---- PROGRAM_PARTICIPANTS
    |
    +---- ROLES ---- ROLE_PERMISSIONS ---- PERMISSIONS
    |
    +---- REPORTS / AUDIT_LOGS / INTEGRATIONS / WEBHOOKS
```

### Database implementation requirements

The table definitions above are the logical schema, not a request to create every table in one migration.

Before implementation, Devin must:
- Define all foreign-key relationships.
- Add composite organization-scoped constraints where needed.
- Add indexes for common query patterns.
- Establish deletion and retention policies.
- Add migration and rollback procedures.
- Test concurrent registration and check-in.
- Test organization isolation.
- Avoid unconstrained JSONB for relational data.
- Avoid storing unnecessary personally identifiable information.

---

# PART 6 — SECURITY AND AUTHORIZATION

Security is a release requirement, not a later enhancement.

## 1. Role-based access control

Initial system roles:

| Role | Permissions |
|---|---|
| Owner | Full organization control |
| Administrator | Organization operations and configuration |
| Community Manager | Community and member management |
| Event Manager | Events, registrations and check-ins |
| Chapter Lead | Assigned chapter operations |
| Program Manager | Programs and cohorts |
| Partnerships Manager | Partners and sponsorships |
| Analyst | Read-only analytics and reports |
| Member | Own profile, registrations and permitted public features |

Roles should be configurable through permissions rather than relying entirely on hardcoded role names.

## 2. Security requirements

- Secure session handling.
- Email verification.
- Password hashing through the authentication provider.
- Rate limiting.
- Input validation using Zod.
- CSRF protections where applicable.
- Secure file uploads.
- MIME type and file-size validation.
- Server-side authorization.
- SQL injection protection through parameterized queries.
- Secret management.
- Signed webhook payloads.
- Audit logging.
- Account and session management.
- Data export and deletion workflows.
- Backup and recovery procedures.

## 3. Important isolation tests

Create at least two organizations:

- Organization A.
- Organization B.

Test that:
- A cannot view B's members.
- A cannot access B's events.
- A cannot download B's reports.
- A cannot manipulate B's registrations.
- A cannot view B's sponsor records.
- A cannot change B's settings.
- A cannot access B's files through guessed URLs.

These tests must run against the actual database and authorization layer, not just mocked frontend components.

---

# PART 7 — API AND INTEGRATION DESIGN

Use REST APIs for external integrations and typed internal services for application functionality.

Suggested routes:

```text
/api/v1/organizations
/api/v1/communities
/api/v1/members
/api/v1/chapters

/api/v1/events
/api/v1/events/:id/registrations
/api/v1/events/:id/check-ins

/api/v1/programs
/api/v1/programs/:id/participants

/api/v1/partners
/api/v1/sponsorships
/api/v1/sponsorships/:id/deliverables

/api/v1/analytics
/api/v1/reports

/api/v1/integrations
/api/v1/webhooks
```

Requirements:
- Versioned endpoints.
- Authentication.
- Permission checks.
- Request validation.
- Pagination.
- Filtering.
- Consistent error responses.
- Rate limiting.
- Idempotency for sensitive operations.
- API documentation.

## Integration roadmap

**First-party integrations:**
- Email/SMTP.
- S3-compatible storage.
- GitHub OAuth.
- Calendar export.
- CSV import/export.

**Later integrations:**
- Google Calendar.
- Discord.
- Telegram.
- WhatsApp Business.
- Luma.
- Eventbrite.
- Payment gateways.
- CRM systems.

Do not make external provider availability a requirement for basic self-hosted functionality.

---

# PART 8 — DEPLOYMENT AND OPERATIONS

## Self-hosted deployment

The first self-hosted deployment should use Docker Compose.

Recommended services:

1. GroundOps web application.
2. PostgreSQL.
3. Redis.
4. Background worker.
5. S3-compatible storage service.
6. Optional reverse proxy.

Provide:
- `.env.example`.
- Docker Compose configuration.
- Database migrations.
- Seed scripts.
- Health-check endpoints.
- Backup scripts.
- Restore documentation.
- Upgrade instructions.
- Admin bootstrap instructions.

## Environments

- Local development.
- Automated testing.
- Staging.
- Production.

Do not commit credentials or real user data.

## Monitoring

Track:
- Application errors.
- API latency.
- Background job failures.
- Database health.
- Email delivery failures.
- Webhook failures.
- File upload failures.
- Authentication anomalies.

## Backup policy

Document:
- Scheduled database backups.
- File storage backup.
- Backup encryption.
- Retention periods.
- Restore testing.
- Recovery point and recovery time objectives.

---

# PART 9 — TESTING STRATEGY

## Unit tests

Test:
- Validation schemas.
- Permission evaluation.
- Registration capacity calculations.
- Ticket verification.
- Attendance calculations.
- Report calculations.
- Webhook signatures.

## Integration tests

Test:
- Organization creation.
- Invitations.
- Member management.
- Event creation.
- Registration creation.
- Ticket generation.
- QR check-in.
- Program enrollment.
- Sponsor deliverable updates.
- Report generation.

## End-to-end tests

Critical user journeys:

1. New organization onboarding.
2. Creating a community.
3. Inviting a team member.
4. Publishing an event.
5. Registering as an attendee.
6. Checking in an attendee.
7. Generating an impact report.
8. Switching organizations.
9. Verifying unauthorized access is blocked.

## Non-functional tests

- Mobile responsiveness.
- Accessibility.
- Performance.
- Concurrent registrations.
- Concurrent check-ins.
- Database recovery.
- Upload restrictions.
- Security regression.
- Self-hosted installation.

---

# PART 10 — FULL DEVELOPMENT ROADMAP

GroundOps should be built in controlled releases. Full product scope does not mean implementing all features simultaneously.

| Phase | Deliverable | Release gate |
|---|---|---|
| 0 | Architecture and foundation | Approved design |
| 1 | Authentication and organizations | Isolation verified |
| 2 | Communities and CRM | Member workflows pass |
| 3 | Events and registration | Public registration works |
| 4 | QR check-in | Attendance integrity verified |
| 5 | Programs and cohorts | Program lifecycle works |
| 6 | Partnerships and sponsorships | Deliverables trackable |
| 7 | Analytics and reports | Metrics verified |
| 8 | Notifications and integrations | Delivery and retries work |
| 9 | API and developer platform | External API documented |
| 10 | Self-hosting and production hardening | Installation and recovery tested |

## Phase completion criteria

Every phase must include:
- Working implementation.
- Database migrations.
- Authorization.
- Unit tests.
- Integration tests where appropriate.
- UI states for loading, errors and empty data.
- Documentation.
- No unresolved critical security issues.
- Successful build and lint checks.
- A clear Git commit or pull request.

A phase is not complete just because the UI exists.

---

# PART 11 — OPEN-SOURCE STRATEGY

## Recommended license: Apache License 2.0

Reasons:
- Permissive commercial use.
- Modification and redistribution.
- Patent grant.
- Suitable for community contributions.
- Allows organizations to self-host and customize.

## Repository strategy

Public GitHub repository:

`groundops/groundops`

The exact organization or repository name should be confirmed before creation.

Recommended repository contents:

```text
README.md
LICENSE
CONTRIBUTING.md
CODE_OF_CONDUCT.md
SECURITY.md
CHANGELOG.md
.env.example
docker-compose.yml
docs/
apps/
packages/
workers/
tests/
```

## Contribution workflow

1. Contributor opens an issue.
2. Issue is reviewed and scoped.
3. Contributor creates a branch.
4. Implementation is submitted through a pull request.
5. Automated checks run.
6. Code review is performed.
7. Changes are merged.
8. Release notes are updated.

## Community roadmap

- Invite community organizers to test.
- Publish the roadmap.
- Encourage feature requests.
- Accept community contributions.
- Create beginner-friendly issues.
- Publish technical architecture decisions.
- Maintain release notes.

## Open-source business model

The software should remain open-source.

Possible future revenue:
- Managed hosting.
- Premium support.
- Enterprise deployment.
- Custom integrations.
- Managed infrastructure.
- Implementation and onboarding services.

Do not introduce artificial feature restrictions into the self-hosted core simply to force users into a paid plan.

---

# PART 12 — INITIAL ACCEPTANCE CRITERIA

GroundOps' first complete public release should satisfy the following:

### Organization management
- [ ] A user can register and log in.
- [ ] A user can create an organization.
- [ ] An organization owner can invite team members.
- [ ] Members can have different permissions.
- [ ] Users can belong to multiple organizations.
- [ ] Organization data is isolated.

### Community CRM
- [ ] Administrators can create members.
- [ ] Members can be edited and archived.
- [ ] Members can be tagged.
- [ ] CSV import and export work.
- [ ] Member activity is tracked.

### Events
- [ ] Organizers can create events.
- [ ] Events can be published.
- [ ] Public event pages are accessible.
- [ ] Registration works.
- [ ] Capacity restrictions work.
- [ ] Confirmation is delivered.

### Check-in
- [ ] Each registration gets a unique ticket.
- [ ] Valid tickets can be scanned.
- [ ] Duplicate scans are rejected.
- [ ] Attendance records are accurate.
- [ ] Check-in history is auditable.

### Programs
- [ ] Administrators can create programs.
- [ ] Cohorts can be created.
- [ ] Participants can be enrolled.
- [ ] Completion can be tracked.

### Partnerships
- [ ] Partners can be created.
- [ ] Sponsorships can be linked to events.
- [ ] Deliverables can be assigned.
- [ ] Deliverable completion can be tracked.

### Analytics and reporting
- [ ] Event attendance metrics are correct.
- [ ] Community growth metrics are correct.
- [ ] Reports can be generated.
- [ ] PDF exports work.
- [ ] Report figures match underlying database records.

### Open-source deployment
- [ ] Docker Compose deployment works.
- [ ] Database migrations work.
- [ ] Environment variables are documented.
- [ ] Backup and restore instructions work.
- [ ] A new developer can follow the setup guide.

---

# PART 13 — DEVIN IMPLEMENTATION PLAYBOOK

This section is designed to be used directly in Devin.

The golden rule: Devin must operate as an engineering teammate. It should inspect the existing repository, explain its plan, implement bounded tasks, run tests and report evidence.

Do not allow it to silently rewrite the architecture or skip failing tests.

## PROMPT 0 — Master project instructions

Use this as the persistent project instruction.

```text
You are the lead software engineer responsible for building GroundOps.

PRODUCT:
GroundOps is a production-grade, open-source community operations
platform that helps organizations manage communities, members,
events, programs, sponsorships, analytics and impact reporting.

PRODUCT DIRECTION:
- Open source.
- Multi-tenant.
- Self-hostable.
- Modular monolith architecture.
- Future hosted SaaS compatibility.
- Production-grade, not a prototype.

TECHNOLOGY:
- Next.js App Router
- TypeScript strict mode
- PostgreSQL
- Drizzle ORM
- Better Auth
- Tailwind CSS
- shadcn/ui
- Zod
- Redis and BullMQ where needed
- S3-compatible storage
- Vitest
- Playwright
- Docker

ENGINEERING RULES:

1. Inspect the repository before modifying anything.
2. Never assume a feature exists without inspecting the code.
3. Never overwrite working functionality without justification.
4. Keep business logic outside presentation components.
5. Use server-side authorization for all protected operations.
6. Validate all external inputs.
7. Use database transactions for critical multi-step operations.
8. Prevent cross-organization data access.
9. Use migrations for every database schema change.
10. Never expose API keys, secrets or private credentials.
11. Never hardcode fake production metrics.
12. Do not use mock data as a substitute for implemented functionality.
13. Build responsive, accessible interfaces.
14. Write tests alongside implementation.
15. Never ignore failing tests or hide errors.
16. Do not claim a task is complete without test evidence.
17. Document important architecture decisions.
18. Avoid unnecessary dependencies.
19. Keep the application deployable through Docker.
20. Follow existing repository conventions unless a documented
    architectural improvement is necessary.

WORKFLOW:

Before implementation:
- Inspect the relevant files.
- Identify dependencies.
- Explain the implementation plan.
- Identify risks and affected modules.

During implementation:
- Work in small logical changes.
- Preserve existing functionality.
- Add or update tests.
- Run relevant checks.

After implementation:
- Summarize changed files.
- Explain architectural decisions.
- Report test results.
- List remaining issues.
- Provide commit-ready changes.

Never report tests as passed if they were not executed.

The complete GroundOps product specification is the source of truth.
When requirements conflict, stop and explain the conflict rather
than silently choosing an interpretation.
```

## PROMPT 1 — Repository audit and technical foundation

```text
We are beginning GroundOps development.

First, inspect the repository and determine whether it is empty
or contains existing application code.

Do not begin implementing business features.

Your task:

1. Inspect the current repository.
2. Propose the application architecture.
3. Establish the monorepo structure.
4. Configure Next.js and TypeScript strict mode.
5. Configure Tailwind CSS and shadcn/ui.
6. Configure ESLint and formatting.
7. Configure Vitest.
8. Configure Playwright.
9. Configure Docker development services.
10. Establish environment variable validation.
11. Create the README and development setup guide.
12. Create the initial CI workflow.

Set up PostgreSQL, Redis and local S3-compatible storage
where required.

Do not add unnecessary services before they are needed.

Deliver:
- Architecture overview.
- Directory structure.
- Installed dependencies.
- Environment configuration.
- Development instructions.
- CI configuration.
- Build and test evidence.

Run the application and verify the foundation works.
```

## PROMPT 2 — Database and authentication

```text
Implement GroundOps authentication and organization foundations.

Requirements:

1. Configure Better Auth with PostgreSQL.
2. Implement registration and login.
3. Implement email verification.
4. Implement secure sessions.
5. Create organization management.
6. Create organization membership.
7. Implement invitation workflows.
8. Implement roles and permissions.
9. Support users belonging to multiple organizations.
10. Implement organization switching.
11. Implement server-side authorization.
12. Add database migrations.

Important:
Every organization-owned operation must validate that the
authenticated user has the required organization membership
and permission.

Create an authorization service that can be reused by every module.

Add two-organization integration tests.

Attempt unauthorized cross-organization access and verify
that the application rejects it.

Do not proceed until the foundation and isolation tests pass.
```

## PROMPT 3 — Community CRM

```text
Implement the GroundOps Community CRM.

Build:

1. Community creation and management.
2. Chapter creation and management.
3. Chapter lead assignments.
4. Member profiles.
5. Community memberships.
6. Member tags.
7. Member search and filtering.
8. Member activity history.
9. CSV import.
10. CSV export.
11. Duplicate detection.
12. Member archiving.

Create a clean administrative interface.

The member directory should support:
- Search.
- Pagination.
- Filtering.
- Sorting.
- Member detail pages.
- Bulk actions with authorization.

Ensure all queries are organization-scoped.

Add tests for member CRUD, membership management,
CSV import and organization isolation.

Do not introduce fake member statistics.
```

## PROMPT 4 — Event management

```text
Implement the complete GroundOps event management module.

Features:

1. Event creation.
2. Event editing.
3. Event deletion or archival.
4. Event categories.
5. Event formats.
6. Event scheduling and timezone handling.
7. Physical and virtual venues.
8. Event images.
9. Event capacity.
10. Event publication workflow.
11. Public event pages.
12. Event-specific registration questions.
13. Event team assignments.
14. Event listing and filtering.

Event states:
- draft
- published
- cancelled
- completed

Implement a polished event management dashboard.

Ensure published event pages can be viewed publicly
without exposing private organization data.

Add tests for event creation, publishing, editing,
cancellation, permissions and timezone behavior.
```

## PROMPT 5 — Registration and ticketing

```text
Implement GroundOps event registration and ticketing.

Requirements:

1. Public registration forms.
2. Custom registration questions.
3. Free ticket types.
4. Paid ticket architecture with pluggable payment providers.
5. Capacity management.
6. Registration confirmation.
7. Registration status management.
8. Attendee cancellation.
9. Waitlist support.
10. Unique ticket generation.
11. QR code generation.
12. Attendee exports.

Important:

- Prevent overbooking under concurrent registrations.
- Use database transactions.
- Use idempotency for retryable registration operations.
- Never expose sensitive attendee data publicly.
- Never store personal information inside QR codes.
- Do not mark paid registrations as confirmed until
  payment verification succeeds.

Add integration tests for capacity limits, duplicate
registration, concurrent registration and ticket generation.

Do not claim payment integration is functional until
a real provider and verified webhook flow are implemented.
```

## PROMPT 6 — QR attendance and check-in

```text
Implement GroundOps event check-in.

Build:

1. Mobile-friendly check-in interface.
2. Camera-based QR scanning.
3. Ticket verification.
4. Manual attendee search.
5. Successful check-in confirmation.
6. Duplicate scan rejection.
7. Check-in operator tracking.
8. Check-in history.
9. Attendance dashboard.
10. Attendance export.

Security:

- QR tokens must be unguessable and non-sensitive.
- Verify ticket ownership and event association.
- Prevent duplicate check-ins atomically.
- Validate organization and event access.
- Record audit history.
- Reject cancelled or revoked tickets.

Add tests for:
- Valid tickets.
- Invalid tickets.
- Expired or revoked tickets.
- Duplicate scans.
- Concurrent scans.
- Unauthorized operators.

After this phase, demonstrate a complete workflow:
registration -> ticket -> QR scan -> attendance dashboard.
```

## PROMPT 7 — Programs and cohorts

```text
Implement the GroundOps programs module.

Build:

1. Program creation.
2. Program categories.
3. Cohort management.
4. Participant enrollment.
5. Participant status tracking.
6. Mentor assignments.
7. Milestones.
8. Completion tracking.
9. Program analytics.

Support use cases such as:
- Developer fellowships.
- Ambassador programs.
- Hackathon incubation.
- Bootcamps.
- Mentorship programs.

Implement proper permissions and organization isolation.

Create a complete program lifecycle test.
```

## PROMPT 8 — Partnerships and sponsorships

```text
Implement the GroundOps partnerships and sponsorship module.

Build:

1. Partner profiles.
2. Sponsor profiles.
3. Partner contacts.
4. Sponsorship records.
5. Sponsorship amounts and currencies.
6. Agreement references.
7. Sponsorship status.
8. Event and program associations.
9. Sponsorship deliverables.
10. Deliverable deadlines.
11. Evidence attachments.
12. Completion tracking.
13. Sponsor-specific reports.

Ensure financial information is only visible to authorized users.

Add audit logs for important financial and partnership changes.

Use integer minor currency units for monetary values.

Test the complete lifecycle from partner creation
to sponsorship deliverable completion.
```

## PROMPT 9 — Analytics and reporting

```text
Implement the GroundOps analytics and reporting engine.

Organization metrics:
- Total members.
- Active members.
- New members.
- Total communities.
- Total events.
- Total registrations.
- Total attendance.
- Attendance rates.
- Community growth.
- Program participation.
- Sponsorship totals.

Event metrics:
- Registrations.
- Attendance.
- No-show rate.
- Registration trends.
- Ticket distribution.
- Feedback.

Chapter metrics:
- Members.
- Events.
- Attendance.
- Growth.
- Participation.

Reporting:
- Event impact reports.
- Monthly reports.
- Quarterly reports.
- Program reports.
- Sponsor reports.

Generate PDF and CSV exports.

CRITICAL:

All analytics must be calculated from real database records.

Define every metric precisely.
Avoid counting cancelled registrations as valid attendance.
Avoid double-counting members or check-ins.
Account for timezones and reporting periods.

Write unit tests for all critical calculations.

Verify that generated report figures match database queries.
```

## PROMPT 10 — Notifications and background jobs

```text
Implement GroundOps notification infrastructure.

Use a provider-adapter architecture.

Initial features:
- Email verification.
- Invitations.
- Registration confirmation.
- Event reminders.
- Event cancellation updates.
- Program notifications.
- Administrative notifications.

Implement:
- Background job processing.
- Retry policies.
- Failed job tracking.
- Idempotent notification handling.
- Delivery status.
- Notification preferences.
- Email templates.

Provide SMTP configuration for self-hosted installations.

Never expose provider credentials.

Test success, retry, failure and duplicate delivery scenarios.
```

## PROMPT 11 — API, webhooks and integrations

```text
Implement the GroundOps external developer platform.

Build versioned REST APIs for:
- Organizations.
- Communities.
- Members.
- Events.
- Registrations.
- Check-ins.
- Programs.
- Partnerships.
- Analytics.
- Reports.

Implement:
- API authentication.
- Scoped permissions.
- Rate limiting.
- Pagination.
- Filtering.
- Request validation.
- Standard error responses.
- Idempotency where appropriate.
- OpenAPI documentation.

Implement webhooks for:
- member.created
- event.published
- registration.created
- registration.cancelled
- attendee.checked_in
- program.completed
- sponsorship.deliverable.completed

Webhook requirements:
- Signed payloads.
- Retry handling.
- Delivery history.
- Failure tracking.
- Secure endpoint validation.
- Secret rotation.

Provide example integration documentation.
```

## PROMPT 12 — Self-hosting and release preparation

```text
Prepare GroundOps for its first complete public release.

Inspect the entire repository.

Verify:

1. Authentication.
2. Organization isolation.
3. Authorization.
4. Community CRM.
5. Event management.
6. Registration.
7. Ticket generation.
8. QR check-in.
9. Programs.
10. Partnerships.
11. Analytics.
12. Reports.
13. Notifications.
14. APIs.
15. Webhooks.

Then:

- Run lint.
- Run type checks.
- Run unit tests.
- Run integration tests.
- Run Playwright tests.
- Run production build.
- Review dependency vulnerabilities.
- Review secret exposure.
- Review access controls.
- Test database migrations.
- Test Docker deployment.
- Test backup and restore.

Create:
- Production Docker Compose configuration.
- Complete .env.example.
- Self-hosting documentation.
- Installation guide.
- Upgrade guide.
- Backup and recovery guide.
- API documentation.
- Contribution guide.
- Security policy.
- Release notes.

Do not declare production readiness if critical tests fail.

Provide a release-readiness report with evidence.
```

---

# PART 14 — DEFINITION OF DONE

A feature is complete only when:

1. Its business logic works.
2. Its database schema and migrations are correct.
3. Authorization is implemented.
4. Inputs are validated.
5. Errors are handled.
6. Loading and empty states exist.
7. Responsive interfaces work.
8. Automated tests pass.
9. Documentation is updated.
10. There is evidence of successful execution.

A visually complete dashboard with non-functional buttons does not count as a completed feature.

---

# PART 15 — PROJECT POSITIONING

## Public description

GroundOps is an open-source community operations platform built for the people powering developer ecosystems.

It brings community CRM, event management, QR check-in, programs, partnerships, analytics and impact reporting into one unified workspace.

Built to be self-hosted, extensible and accessible to communities of every size.

## Short description

The open-source operating system for developer communities.

## Suggested GitHub repository description

Open-source community operations platform for managing members, events, programs, partnerships, analytics and impact reporting.

## Suggested README introduction

Welcome to GroundOps.

GroundOps is an open-source platform designed to simplify how developer communities operate.

Whether you're managing a local developer meetup, a university tech community, a regional developer ecosystem or a global builder network, GroundOps gives you the infrastructure to organize your operations, understand your members and measure your impact.

Built for community builders. Powered by open source.

---

# FINAL DEVELOPMENT PRINCIPLE

GroundOps should not become a collection of disconnected dashboards.

Every module should contribute to a connected community lifecycle:

**Discover → Join → Engage → Participate → Grow → Measure → Report**

A person joins a community, participates in activities, attends events, joins programs, contributes to the ecosystem and creates measurable impact.

GroundOps should make that entire lifecycle visible and manageable.

**The ultimate goal is to build infrastructure that community organizers actually depend on.**