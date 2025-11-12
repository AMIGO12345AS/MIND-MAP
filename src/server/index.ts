import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import { v4 as uuidv4 } from 'uuid';
import type { MindMap, Node } from '../types/index.js';

const app = express();
const PORT = 3001;

// Middleware
app.use(cors());
app.use(bodyParser.json({ limit: '50mb' }));
app.use(bodyParser.urlencoded({ limit: '50mb', extended: true }));

// In-memory storage (replace with database in production)
const mindmaps: Map<string, MindMap> = new Map();
const sharedLinks: Map<string, any> = new Map();

function serializeMindMap(
  mindmap: MindMap
): Omit<MindMap, 'nodes'> & { nodes: Node[] } {
  return {
    ...mindmap,
    nodes: Array.from(mindmap.nodes.values()),
  };
}

function mapNodesFromArray(
  nodes: Node[] | undefined,
  fallback: Map<string, Node>
): Map<string, Node> {
  if (!nodes || !Array.isArray(nodes)) {
    return fallback;
  }

  return new Map(nodes.map((node) => [node.id, node]));
}

// Utils
function createDefaultNode(id: string, label: string, parentId: string | null = null): Node {
  return {
    id,
    label,
    parentId,
    children: [],
    style: {
      backgroundColor: '#4A90E2',
      textColor: '#ffffff',
      fontSize: 14,
      fontWeight: 'normal',
      shape: 'rounded',
    },
    notes: '',
    tags: [],
    priority: 'medium',
    attachments: [],
    collapsed: false,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
}

function createDefaultMindMap(title: string): MindMap {
  const rootNodeId = uuidv4();
  const nodes = new Map<string, Node>();
  const rootNode = createDefaultNode(rootNodeId, 'Central Topic');
  nodes.set(rootNodeId, rootNode);

  return {
    id: uuidv4(),
    title,
    description: '',
    rootNodeId,
    nodes,
    theme: {
      name: 'default',
      colors: {
        primary: '#4A90E2',
        secondary: '#50C878',
        accent: '#FFB347',
        background: '#FFFFFF',
        text: '#333333',
      },
      fontFamily: 'Segoe UI, Tahoma, Geneva, Verdana, sans-serif',
      strokeWidth: 2,
    },
    layout: 'mindmap',
    zoom: 1,
    pan: { x: 0, y: 0 },
    createdAt: Date.now(),
    updatedAt: Date.now(),
    collaborators: [],
    tags: [],
    isPublic: false,
    version: 1,
  };
}

// Routes
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Mindmap CRUD
app.post('/mindmaps', (req, res) => {
  const { title = 'New Mind Map' } = req.body;
  const mindmap = createDefaultMindMap(title);
  mindmaps.set(mindmap.id, mindmap);
  res.status(201).json(serializeMindMap(mindmap));
});

app.get('/mindmaps', (_req, res) => {
  const maps = Array.from(mindmaps.values()).map(serializeMindMap);
  res.json(maps);
});

app.get('/mindmaps/:id', (req, res) => {
  const mindmap = mindmaps.get(req.params.id);
  if (!mindmap) {
    return res.status(404).json({ error: 'Mind map not found' });
  }
  res.json(serializeMindMap(mindmap));
});

app.put('/mindmaps/:id', (req, res) => {
  const mindmap = mindmaps.get(req.params.id);
  if (!mindmap) {
    return res.status(404).json({ error: 'Mind map not found' });
  }

  const payload = (req.body ?? {}) as Partial<MindMap> & { nodes?: unknown };
  const incomingNodes = Array.isArray(payload.nodes) ? (payload.nodes as Node[]) : undefined;
  const { nodes: _ignoredNodes, ...rest } = payload;

  const updated: MindMap = {
    ...mindmap,
    ...rest,
    nodes: mapNodesFromArray(incomingNodes, mindmap.nodes),
    updatedAt: Date.now(),
    version: mindmap.version + 1,
  };

  mindmaps.set(req.params.id, updated);
  res.json(serializeMindMap(updated));
});

app.delete('/mindmaps/:id', (req, res) => {
  const deleted = mindmaps.delete(req.params.id);
  if (!deleted) {
    return res.status(404).json({ error: 'Mind map not found' });
  }
  res.status(204).send();
});

// Node operations
app.post('/mindmaps/:id/nodes', (req, res) => {
  const { label, parentId } = req.body;
  const mindmap = mindmaps.get(req.params.id);

  if (!mindmap) {
    return res.status(404).json({ error: 'Mind map not found' });
  }

  const nodeId = uuidv4();
  const newNode = createDefaultNode(nodeId, label, parentId);

  // Update parent's children list
  if (parentId) {
    const parent = mindmap.nodes.get(parentId);
    if (parent) {
      parent.children.push(nodeId);
    }
  }

  mindmap.nodes.set(nodeId, newNode);
  mindmap.updatedAt = Date.now();
  mindmap.version++;

  res.status(201).json(newNode);
});

app.put('/mindmaps/:id/nodes/:nodeId', (req, res) => {
  const mindmap = mindmaps.get(req.params.id);
  if (!mindmap) {
    return res.status(404).json({ error: 'Mind map not found' });
  }

  const node = mindmap.nodes.get(req.params.nodeId);
  if (!node) {
    return res.status(404).json({ error: 'Node not found' });
  }

  const updated = {
    ...node,
    ...req.body,
    id: node.id,
    parentId: node.parentId,
    updatedAt: Date.now(),
  };

  mindmap.nodes.set(req.params.nodeId, updated);
  mindmap.updatedAt = Date.now();
  mindmap.version++;

  res.json(updated);
});

app.delete('/mindmaps/:id/nodes/:nodeId', (req, res) => {
  const mindmap = mindmaps.get(req.params.id);
  if (!mindmap) {
    return res.status(404).json({ error: 'Mind map not found' });
  }

  const node = mindmap.nodes.get(req.params.nodeId);
  if (!node) {
    return res.status(404).json({ error: 'Node not found' });
  }

  // Remove from parent's children
  if (node.parentId) {
    const parent = mindmap.nodes.get(node.parentId);
    if (parent) {
      parent.children = parent.children.filter((id) => id !== req.params.nodeId);
    }
  }

  // Recursively delete children
  const deleteNodeAndChildren = (nodeId: string) => {
    const n = mindmap.nodes.get(nodeId);
    if (n) {
      n.children.forEach(deleteNodeAndChildren);
      mindmap.nodes.delete(nodeId);
    }
  };

  deleteNodeAndChildren(req.params.nodeId);
  mindmap.updatedAt = Date.now();
  mindmap.version++;

  res.status(204).send();
});

// Export functionality
app.post('/mindmaps/:id/export', (req, res) => {
  const { format = 'json' } = req.body;
  const mindmap = mindmaps.get(req.params.id);

  if (!mindmap) {
    return res.status(404).json({ error: 'Mind map not found' });
  }

  let exported: any;

  switch (format) {
    case 'json':
      exported = serializeMindMap(mindmap);
      res.json(exported);
      break;

    case 'xmind':
      // Basic XMind format export
      exported = {
        id: uuidv4(),
        rootTopic: convertToXmindFormat(mindmap),
        title: mindmap.title,
      };
      res.json(exported);
      break;

    default:
      res.status(400).json({ error: 'Unsupported format' });
  }
});

// Import functionality
app.post('/mindmaps/import', (req, res) => {
  const { data, format = 'json' } = req.body;

  try {
    let mindmap: MindMap;

    if (format === 'json') {
      mindmap = {
        ...data,
        id: uuidv4(),
        createdAt: Date.now(),
        updatedAt: Date.now(),
        version: 1,
        nodes: new Map(data.nodes.map((n: Node) => [n.id, n])),
      };
    } else if (format === 'xmind') {
      mindmap = createDefaultMindMap(data.title || 'Imported Mind Map');
      // Convert XMind format to internal format
      populateFromXmind(mindmap, data.rootTopic, mindmap.rootNodeId);
    } else {
      return res.status(400).json({ error: 'Unsupported format' });
    }

    mindmaps.set(mindmap.id, mindmap);
    res.status(201).json(serializeMindMap(mindmap));
  } catch (error) {
    res.status(400).json({ error: 'Invalid import data' });
  }
});

// Helper functions
function convertToXmindFormat(mindmap: MindMap): any {
  const root = mindmap.nodes.get(mindmap.rootNodeId);
  if (!root) return null;

  return {
    title: root.label,
    children: root.children
      .map((childId) => mindmap.nodes.get(childId))
      .filter(Boolean)
      .map((child) => convertNodeToXmind(child, mindmap)),
  };
}

function convertNodeToXmind(node: Node | undefined, mindmap: MindMap): any {
  if (!node) return null;

  return {
    title: node.label,
    children: node.children
      .map((childId) => mindmap.nodes.get(childId))
      .filter(Boolean)
      .map((child) => convertNodeToXmind(child, mindmap)),
    notes: node.notes || undefined,
  };
}

function populateFromXmind(mindmap: MindMap, xmindNode: any, parentId: string): void {
  const root = mindmap.nodes.get(parentId);
  if (!root || !xmindNode.children) return;

  xmindNode.children.forEach((child: any) => {
    const nodeId = uuidv4();
    const newNode = createDefaultNode(nodeId, child.title, parentId);
    if (child.notes) newNode.notes = child.notes;

    mindmap.nodes.set(nodeId, newNode);
    root.children.push(nodeId);

    if (child.children) {
      populateFromXmind(mindmap, child, nodeId);
    }
  });
}

// Collaboration endpoints
app.post('/mindmaps/:id/share', (req, res) => {
  const { permission = 'view' } = req.body;
  const mindmap = mindmaps.get(req.params.id);

  if (!mindmap) {
    return res.status(404).json({ error: 'Mind map not found' });
  }

  const token = uuidv4();
  const sharedLink = {
    id: uuidv4(),
    mindmapId: req.params.id,
    token,
    permission,
    createdAt: Date.now(),
  };

  sharedLinks.set(token, sharedLink);
  res.json({
    ...sharedLink,
    url: `/shared/${token}`,
  });
});

// Statistics
app.get('/mindmaps/:id/statistics', (req, res) => {
  const mindmap = mindmaps.get(req.params.id);
  if (!mindmap) {
    return res.status(404).json({ error: 'Mind map not found' });
  }

  const nodes = Array.from(mindmap.nodes.values());
  const stats = {
    totalNodes: nodes.length,
    maxDepth: calculateMaxDepth(mindmap),
    nodesByPriority: {
      critical: nodes.filter((n) => n.priority === 'critical').length,
      high: nodes.filter((n) => n.priority === 'high').length,
      medium: nodes.filter((n) => n.priority === 'medium').length,
      low: nodes.filter((n) => n.priority === 'low').length,
    },
    tagsUsed: [...new Set(nodes.flatMap((n) => n.tags))],
    createdAt: mindmap.createdAt,
    lastModified: mindmap.updatedAt,
    version: mindmap.version,
  };

  res.json(stats);
});

function calculateMaxDepth(mindmap: MindMap, nodeId = '', depth = 0): number {
  const node = nodeId ? mindmap.nodes.get(nodeId) : mindmap.nodes.get(mindmap.rootNodeId);
  if (!node || !node.children.length) return depth;

  return Math.max(...node.children.map((childId) => calculateMaxDepth(mindmap, childId, depth + 1)));
}

// Error handling
app.use((_req, res) => {
  res.status(404).json({ error: 'Not found' });
});

app.listen(PORT, () => {
  console.log(`🧠 MindMap Elite Server running on http://localhost:${PORT}`);
});
