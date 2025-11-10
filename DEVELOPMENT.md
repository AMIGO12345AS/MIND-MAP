# Development Guide

## Getting Started

### Setup
```bash
npm install
```

### Development Mode
```bash
npm run dev
```

This starts both servers:
- React frontend on http://localhost:5173
- Express backend on http://localhost:3001

### Type Checking
```bash
npm run type-check
```

### Linting & Formatting
```bash
npm run lint
npm run format
```

## Architecture

### Frontend Structure
- **pages/**: Full-page components (HomePage, EditorPage, etc)
- **components/**: Reusable UI components
- **hooks/**: Custom React hooks (future)
- **utils/**: Utility functions (future)

### Backend Structure
- Single Express server with in-memory data store
- RESTful API endpoints
- CORS enabled for frontend communication

### Data Flow
```
React Component → Fetch API → Express Server → In-Memory Store → Response
```

## Adding New Features

### Adding a New Page
1. Create component in `src/client/pages/NewPage.tsx`
2. Create styles in `src/client/pages/NewPage.css`
3. Add route in `App.tsx`:
   ```tsx
   <Route path="/new-page" element={<NewPage user={user} />} />
   ```
4. Add navigation link in `Navigation.tsx`

### Adding a New API Endpoint
1. Add route handler in `src/server/index.ts`
2. Define types in `src/types/index.ts` if needed
3. Test with curl or Postman

### Adding a New Node Property
1. Update `Node` interface in `src/types/index.ts`
2. Update `createDefaultNode()` in `src/server/index.ts`
3. Update `NodeEditor.tsx` to expose the property
4. Update database schema (when implemented)

## Styling Convention

### CSS Variables
Use the custom properties defined in `src/client/index.css`:
```css
var(--primary)     /* #4a90e2 */
var(--secondary)   /* #50c878 */
var(--accent)      /* #ffb347 */
var(--danger)      /* #e74c3c */
var(--dark)        /* #2c3e50 */
var(--light)       /* #ecf0f1 */
var(--border)      /* #bdc3c7 */
var(--text)        /* #333333 */
var(--text-light)  /* #7f8c8d */
```

### Responsive Breakpoints
- Mobile: < 768px
- Tablet: 768px - 1024px
- Desktop: > 1024px

## Performance Tips

### Canvas Rendering
- The SVG canvas recalculates node positions on every change
- For large mind maps (1000+ nodes), consider:
  - Virtual scrolling
  - Canvas rendering instead of SVG
  - Web Workers for position calculations

### Data Storage
- Currently using Map for O(1) lookups
- When adding database, consider:
  - Caching frequently accessed data
  - Pagination for large result sets
  - Indexing on frequently queried fields

## Testing

### Manual Testing
1. Create a new mind map
2. Add multiple nodes
3. Test edit/delete operations
4. Try export functionality
5. Test responsive design on different screen sizes

### API Testing
```bash
# Create mind map
curl -X POST http://localhost:3001/mindmaps \
  -H "Content-Type: application/json" \
  -d '{"title":"Test Map"}'

# Get all mind maps
curl http://localhost:3001/mindmaps

# Get specific mind map
curl http://localhost:3001/mindmaps/{id}

# Delete mind map
curl -X DELETE http://localhost:3001/mindmaps/{id}
```

## Future Improvements

### High Priority
- [ ] Database integration (PostgreSQL or MongoDB)
- [ ] User authentication and authorization
- [ ] Real-time collaboration with WebSockets
- [ ] Better canvas rendering (canvas API or WebGL)
- [ ] Full export support (PNG, SVG, PDF)

### Medium Priority
- [ ] Template library
- [ ] Advanced search and filtering
- [ ] Keyboard shortcuts
- [ ] Undo/Redo functionality
- [ ] Version history

### Low Priority
- [ ] Mobile native apps
- [ ] Plugin system
- [ ] Analytics
- [ ] AI-powered features

## Troubleshooting

### Frontend not connecting to backend
- Verify backend is running on port 3001
- Check CORS settings in `src/server/index.ts`
- Check proxy settings in `vite.config.ts`

### TypeScript errors
- Run `npm run type-check`
- Check `tsconfig.json` for compiler options
- Ensure all imports have proper type definitions

### Styling issues
- Check CSS class names match between HTML and CSS files
- Verify CSS variables are defined
- Check for CSS specificity conflicts

## Code Style

### TypeScript
- Use strict mode (`"strict": true` in tsconfig.json)
- Avoid `any` types
- Use interfaces for object types
- Use `const` by default

### React
- Use functional components
- Use hooks instead of class components
- Props should be typed with interfaces
- Memoize expensive calculations

### CSS
- Follow BEM naming convention
- Use CSS variables for colors
- Mobile-first responsive design
- Consistent spacing with rem units

## Deployment

### Build
```bash
npm run build
```

Produces:
- Frontend: `dist/client/`
- Backend: `dist/` (TypeScript compiled to JS)

### Docker (Future)
Create a Dockerfile for containerization

### Environment Variables (Future)
- Database connection string
- API keys
- Port configuration
