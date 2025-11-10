# MindMap Elite

A modern, feature-rich mind mapping application designed as a better alternative to XMind. Create, organize, customize, and share your ideas visually with an intuitive web-based interface.

## ✨ Features

### Core Features
- **Multiple Layouts**: Mind map, hierarchy, tree, graph, and fishbone layouts
- **Rich Node Customization**: Colors, fonts, shapes, icons, and styles
- **Priority System**: Mark nodes as critical, high, medium, or low priority
- **Notes & Attachments**: Add detailed notes and file attachments to nodes
- **Tags & Labels**: Organize nodes with custom tags
- **Real-time Collaboration Ready**: Foundation for multi-user editing

### Organization & Management
- **Auto-save Functionality**: Your work is saved automatically
- **Tag System**: Categorize and filter mind maps and nodes
- **Search & Filter**: Easily find specific mind maps
- **Statistics**: Track node count, depth, priorities, and more
- **Gallery View**: Browse all mind maps in a beautiful grid

### Import/Export
- **Multiple Formats**: Export to JSON, XMind, FreeMind formats
- **Image Export**: Save mind maps as PNG or SVG
- **PDF Export**: Generate PDF versions of your mind maps
- **Import Support**: Import mind maps from various formats

### Sharing & Collaboration
- **Shareable Links**: Generate custom sharing links with permissions
- **Permission Levels**: View-only, edit, and comment permissions
- **Collaboration Ready**: Foundation for real-time multi-user editing

### User Experience
- **Responsive Design**: Works on desktop, tablet, and mobile
- **Dark/Light Themes**: Switch between themes
- **Keyboard Shortcuts**: Quick access to common operations
- **Drag & Drop**: Intuitive node manipulation
- **Zoom & Pan**: Navigate large mind maps easily

## 🚀 Quick Start

### Prerequisites
- Node.js 16+ 
- npm or yarn

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd mindmap-elite

# Install dependencies
npm install

# Start development servers
npm run dev
```

This will start:
- **Frontend**: http://localhost:5173
- **Backend**: http://localhost:3001

### Build for Production

```bash
# Build both frontend and backend
npm run build

# Check for type errors
npm run type-check

# Format code
npm run format

# Lint code
npm run lint
```

## 📁 Project Structure

```
mindmap-elite/
├── src/
│   ├── client/                    # React frontend
│   │   ├── components/            # Reusable components
│   │   │   ├── Navigation.tsx     # Main navigation bar
│   │   │   ├── MindMapCanvas.tsx  # SVG canvas for mind map visualization
│   │   │   └── NodeEditor.tsx     # Node properties editor
│   │   ├── pages/                 # Page components
│   │   │   ├── HomePage.tsx       # Landing and main page
│   │   │   ├── EditorPage.tsx     # Mind map editor
│   │   │   ├── GalleryPage.tsx    # Mind map gallery
│   │   │   └── SettingsPage.tsx   # User settings
│   │   ├── hooks/                 # Custom React hooks
│   │   ├── utils/                 # Utility functions
│   │   ├── App.tsx                # Main app component
│   │   └── index.tsx              # Entry point
│   ├── server/                    # Express backend
│   │   └── index.ts               # Server and API routes
│   └── types/                     # TypeScript type definitions
├── index.html                     # HTML template
├── vite.config.ts                 # Vite configuration
├── tsconfig.json                  # TypeScript configuration
├── package.json                   # Dependencies and scripts
└── README.md                      # This file
```

## 🔄 API Endpoints

### Mind Maps
- `GET /api/mindmaps` - Get all mind maps
- `POST /api/mindmaps` - Create new mind map
- `GET /api/mindmaps/:id` - Get specific mind map
- `PUT /api/mindmaps/:id` - Update mind map
- `DELETE /api/mindmaps/:id` - Delete mind map

### Nodes
- `POST /api/mindmaps/:id/nodes` - Create new node
- `PUT /api/mindmaps/:id/nodes/:nodeId` - Update node
- `DELETE /api/mindmaps/:id/nodes/:nodeId` - Delete node

### Export & Import
- `POST /api/mindmaps/:id/export` - Export mind map (formats: json, xmind, freemind, png, svg, pdf)
- `POST /api/mindmaps/import` - Import mind map from JSON or XMind format

### Sharing
- `POST /api/mindmaps/:id/share` - Generate shareable link
- `GET /api/shared/:token` - Access shared mind map

### Statistics
- `GET /api/mindmaps/:id/statistics` - Get mind map statistics

## 🎨 Customization

### Themes
Modify the color scheme in `src/client/index.css`:
```css
:root {
  --primary: #4a90e2;
  --secondary: #50c878;
  --accent: #ffb347;
  --danger: #e74c3c;
  /* ... more variables ... */
}
```

### Node Styles
Customize node styling by modifying the `NodeStyle` interface in `src/types/index.ts` and updating the rendering logic in `MindMapCanvas.tsx`.

### Layouts
Implement additional layout algorithms by extending the layout calculation logic in `MindMapCanvas.tsx`.

## 📊 Data Model

### Key Types

**Node**
```typescript
interface Node {
  id: string;
  label: string;
  parentId: string | null;
  children: string[];
  style: NodeStyle;
  notes: string;
  tags: string[];
  priority: 'low' | 'medium' | 'high' | 'critical';
  dueDate?: string;
  attachments: Attachment[];
  createdAt: number;
  updatedAt: number;
}
```

**MindMap**
```typescript
interface MindMap {
  id: string;
  title: string;
  description: string;
  rootNodeId: string;
  nodes: Map<string, Node>;
  theme: Theme;
  layout: LayoutType;
  zoom: number;
  pan: { x: number; y: number };
  createdAt: number;
  updatedAt: number;
  collaborators: Collaborator[];
  tags: string[];
  isPublic: boolean;
  version: number;
}
```

## 🔐 Security Considerations

- Input validation on all API endpoints
- XSS protection through React's automatic escaping
- CSRF tokens (implement for production)
- SQL injection prevention (use parameterized queries when using a database)
- Rate limiting (implement for production)
- User authentication (implement for production)

## 🗄️ Database (Future)

Currently using in-memory storage. For production, integrate:
- PostgreSQL with TypeORM
- MongoDB with Mongoose
- Firebase Firestore

## 🤝 Contributing

Contributions are welcome! Please:
1. Create a feature branch
2. Make your changes
3. Write/update tests
4. Submit a pull request

## 📝 License

MIT License - Feel free to use this project for personal or commercial purposes.

## 🚀 Future Enhancements

- [ ] Real-time collaboration with WebSockets
- [ ] Advanced export options (PowerPoint, Word)
- [ ] Template library
- [ ] Analytics and insights
- [ ] Mobile native apps
- [ ] Plugin system
- [ ] AI-powered suggestions
- [ ] Presentation mode
- [ ] Version history and undo/redo
- [ ] Full-text search
- [ ] Custom shortcuts
- [ ] Integration with other tools

## 💡 Tips

### Performance Optimization
- For large mind maps (1000+ nodes), consider virtualizing the canvas
- Implement canvas rendering optimization using web workers
- Cache node positions calculations

### Best Practices
- Keep node labels concise (10-15 characters)
- Use meaningful tags for better organization
- Regularly export your mind maps as backups
- Use priorities effectively to highlight important nodes

### Keyboard Shortcuts (To Implement)
- `Ctrl+N` - New mind map
- `Ctrl+S` - Save
- `Ctrl+E` - Export
- `Ctrl+Z` - Undo
- `Ctrl+Y` - Redo
- `Delete` - Delete selected node
- `Tab` - Add child node
- `Shift+Tab` - Add sibling node

## 📞 Support

For issues, feature requests, or questions:
1. Check existing issues on GitHub
2. Create a detailed bug report
3. Include steps to reproduce
4. Provide environment information

## 🙏 Acknowledgments

Inspired by XMind, FreeMind, and other great mind mapping tools. Built with React, TypeScript, and Express.js.

---

**MindMap Elite** - Think Better, Create Better, Share Better 🧠✨
