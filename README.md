# Route Hub - Route Planner v4

A simple, intuitive tool for planning multi-stop trips. Helps users create,
optimize, save, and share routes with multiple waypoints.

## Development Notes

### Local Development

**Important:** Run using `npx vercel dev` NOT `npm run dev` to ensure API routes
work correctly.

### Key Features

- **Location Search**: Google Places autocomplete integration
- **Interactive Map**: Visual representation of your route
- **Route Optimization**: Sort stops by distance
- **Save/Load Routes**: Persistent storage in localStorage
- **Share Routes**: Generate shareable links or post to social media
- **Google Maps Integration**: Open routes directly in Google Maps

### Technical Implementation Details

#### Location Handling

- **Place Selection**: When a user selects a place, we store:
    - `name`: Short display name (e.g., "Boston")
    - `description`: Full descriptive text (e.g., "Boston, MA, USA")
    - `placeId`: Google's unique place identifier
    - `location`: Lat/lng coordinates

- **Google Maps Integration**: Uses `description` for accurate location
  targeting

#### State Management

- **Current Route**: Stored in `stops` array with Vue reactivity
- **Persistence**: Routes are auto-saved to localStorage
- **Saved Routes**: User-named routes stored in localStorage

#### UI Components

- **Bottom Drawer**: Sliding panel for actions, responsive to device type
- **Map Component**: Google Maps integration with custom markers
- **Modal System**: Save, Load, Share, and confirmation modals

### Known Issues & Solutions

- **Google Maps URL Format**: Using descriptions rather than place IDs for
  accurate routing
- **Drawer Position**: Requires careful management for mobile devices

### API Requirements

API routes needed:

- `/api/autocomplete`: Google Places autocomplete
- `/api/placedetails`: Google Places details
- `/api/shorten`: URL shortener for sharing

### Future Improvements

- [ ] Add caching for API requests
- [ ] Implement more robust error handling
- [ ] Add route distance/time estimation
- [ ] Consider server-side persistence

## Quick Reference

### Key Code Locations

- **Main App Logic**: `src/App.vue`
- **Bottom Drawer**: `src/components/BottomDrawer.vue`
- **API Routes**: `/api/` directory

### Development Commands

```bash
# Run development server with API support
npx vercel dev

# Build for production
npm run build

# Deploy to production
npx vercel --prod
```
