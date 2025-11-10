export interface Node {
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
  position?: { x: number; y: number };
  collapsed?: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface NodeStyle {
  backgroundColor?: string;
  textColor?: string;
  borderColor?: string;
  fontSize?: number;
  fontWeight?: 'normal' | 'bold';
  shape?: 'rectangle' | 'rounded' | 'diamond' | 'circle';
  icon?: string;
}

export interface Attachment {
  id: string;
  name: string;
  type: string;
  url: string;
  size: number;
  uploadedAt: number;
}

export interface MindMap {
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

export interface Theme {
  name: string;
  colors: Record<string, string>;
  fontFamily: string;
  strokeWidth: number;
}

export interface Collaborator {
  id: string;
  name: string;
  email: string;
  role: 'owner' | 'editor' | 'viewer';
  joinedAt: number;
}

export type LayoutType = 'mindmap' | 'hierarchy' | 'tree' | 'graph' | 'fishbone';

export interface User {
  id: string;
  username: string;
  email: string;
  avatar?: string;
  createdAt: number;
}

export interface SharedLink {
  id: string;
  mindmapId: string;
  token: string;
  expiresAt?: number;
  permission: 'view' | 'edit' | 'comment';
  createdBy: string;
  createdAt: number;
}

export interface Comment {
  id: string;
  nodeId: string;
  userId: string;
  text: string;
  createdAt: number;
  updatedAt: number;
  replies: Comment[];
}

export interface Export {
  format: 'png' | 'svg' | 'pdf' | 'json' | 'xmind' | 'freemind';
  quality?: number;
  includeNotes?: boolean;
  scale?: number;
}
