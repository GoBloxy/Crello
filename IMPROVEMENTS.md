# Trello Clone - Improvements & Roadmap

## Current Features
- Board management (create, edit, delete, star)
- List management with drag-and-drop reordering
- Card management with full CRUD
- Nested checklists with sub-items and per-user completion tracking
- Labels with full CRUD and color picker
- Card members assignment
- Comments system
- File and URL attachments with cover image support
- Due dates with visual indicators
- Board invitations via shareable links
- Board resources section (courses, playlists, books, etc.)
- Real-time presence (online users indicator)
- Dark mode support

---

## UI/UX Issues Identified

### Critical
1. ~~**Native `confirm()` dialogs** - Replace with custom confirmation dialogs~~ **FIXED**
   - Created `ConfirmDialog` component in `src/components/ui/confirm-dialog.tsx`
   - Updated: CardModal, List (others pending)
   
2. **Inconsistent styling** - Hardcoded colors instead of theme tokens
   - Files affected: editor.tsx, various board components

3. **Non-functional features** - Buttons/items that don't work
   - Notifications button in Navbar
   - Settings item in UserMenu (disabled)

### Medium Priority
4. **Hardcoded "Private" label** - Should reflect actual board visibility
   - File: BoardHeader.tsx

5. **Inconsistent title** - BoardActivitySidebar shows "Menu" but contains "Activity"
   - File: BoardActivitySidebar.tsx

6. **Loading states** - Use skeletons instead of spinners for better UX

7. **Error states** - Inconsistent styling across pages

### Low Priority
8. **External asset dependency** - Auth layout uses external SVG
9. **Disabled tab styling** - Profile page tabs could be clearer
10. **Mobile responsiveness** - Some components could be improved

---

## Future Features to Implement

### High Priority
- [ ] Notifications system (real-time)
- [ ] Board templates
- [ ] Card templates
- [ ] Search functionality (global search)
- [ ] Keyboard shortcuts

### Medium Priority
- [ ] Board archive/restore
- [ ] Card archive/restore
- [ ] Activity log per card
- [ ] Card dependencies (blocking/blocked by)
- [ ] Custom fields on cards
- [ ] Card voting/reactions
- [ ] Board backgrounds (images, patterns)
- [ ] Export board to JSON/CSV

### Low Priority
- [ ] Time tracking on cards
- [ ] Recurring cards
- [ ] Card automations (Butler-like)
- [ ] Calendar view
- [ ] Timeline/Gantt view
- [ ] Mobile app (React Native)
- [ ] Email notifications
- [ ] Slack/Discord integrations
- [ ] API for external integrations

---

## Technical Debt

### Code Quality
- [ ] Replace `any` types with proper TypeScript interfaces
- [ ] Add unit tests for server actions
- [ ] Add E2E tests with Playwright
- [ ] Improve error handling consistency
- [ ] Add request rate limiting
- [ ] Add input sanitization

### Performance
- [ ] Implement virtual scrolling for large boards
- [ ] Optimize Supabase queries (reduce over-fetching)
- [ ] Add service worker for offline support
- [ ] Implement optimistic updates more consistently
- [ ] Add image optimization/compression

### Security
- [ ] Audit RLS policies comprehensively
- [ ] Add CSRF protection
- [ ] Implement proper session management
- [ ] Add input validation on server-side
- [ ] Rate limit API endpoints

---

## Design System

### Color Palette (Current)
```css
Primary: Blue (#0079bf, #2563eb)
Success: Green (#61bd4f)
Warning: Yellow (#f2d600), Orange (#ff9f1a)
Danger: Red (#eb5a46)
Neutral: Slate grays
```

### Typography
- Font: Inter (system fallback)
- Headings: font-bold
- Body: font-medium / font-normal

### Spacing Scale
- xs: 0.5rem (8px)
- sm: 0.75rem (12px)
- md: 1rem (16px)
- lg: 1.5rem (24px)
- xl: 2rem (32px)

### Border Radius
- sm: 0.375rem (6px)
- md: 0.5rem (8px)
- lg: 0.75rem (12px)
- xl: 1rem (16px)

---

## Completed Improvements

### January 2026
- [x] React Query integration for data fetching
- [x] Optimistic updates for checklist items
- [x] Instant card modal close
- [x] Label CRUD operations
- [x] URL attachments support
- [x] Board resources section
- [x] Invitation expiration & max uses
- [x] Admin permission checks for invites
- [x] Card modal width increase
- [x] Comprehensive UI/UX revamp
  - Modern navbar with clean design
  - Cleaner card and list styling
  - Improved auth pages (login/signup)
  - Better profile settings page
  - Custom scrollbar styling
  - Antialiased text rendering
- [x] ConfirmDialog component (replaces native confirm())
- [x] Cleaner landing page with light theme

---

## Contributing

When working on improvements:
1. Create a feature branch
2. Update this document if adding new features
3. Ensure dark mode compatibility
4. Test on mobile viewports
5. Follow existing code patterns
