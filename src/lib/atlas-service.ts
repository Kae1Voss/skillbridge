import dagre from 'dagre';

export interface AtlasNode {
  id: string;
  slug: string;
  name: string;
  description: string;
  capability?: string;
  category: string;
  cluster_label?: string;
  status: 'locked' | 'unlocked' | 'in-progress' | 'completed' | 'not-started';
  is_primary: boolean;
  depth: number;
  x?: number;
  y?: number;
}

export interface AtlasCluster {
  id: string;
  label: string;
  x: number;
  y: number;
  width: number;
  height: number;
  nodeCount: number;
  completedCount: number;
}

export interface AtlasEdge {
  id: string;
  source: string;
  target: string;
  type: string;
}

export interface AtlasGraph {
  nodes: AtlasNode[];
  edges: AtlasEdge[];
  clusters: AtlasCluster[];
}

export async function fetchAtlasGraph(occupationSlug: string, title?: string, token?: string): Promise<AtlasGraph> {
  const url = new URL(`/api/atlas/graph`, window.location.origin);
  url.searchParams.append('occupation', occupationSlug);
  if (title) url.searchParams.append('title', title);
  
  const headers: Record<string, string> = {};
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(url.toString(), { headers });
  if (!res.ok) throw new Error('Failed to fetch graph');
  return res.json();
}

/**
 * Computes the "World Map" view where Clusters are treated as nodes.
 */
export function computeWorldLayout(graph: AtlasGraph): { clusters: AtlasCluster[], edges: AtlasEdge[] } {
  const g = new dagre.graphlib.Graph();
  g.setGraph({ rankdir: 'LR', ranksep: 200, nodesep: 100, marginx: 100, marginy: 100 });
  g.setDefaultEdgeLabel(() => ({}));

  const clusters = Array.from(new Set(graph.nodes.map(n => n.cluster_label).filter(Boolean)));
  
  clusters.forEach(cid => {
    const clusterNodes = graph.nodes.filter(n => n.cluster_label === cid);
    const completed = clusterNodes.filter(n => n.status === 'completed').length;
    g.setNode(cid!, { 
        label: cid, 
        width: 300, 
        height: 180,
        nodeCount: clusterNodes.length,
        completedCount: completed
    });
  });

  // Calculate edges between clusters
  const clusterEdges: AtlasEdge[] = [];
  graph.edges.forEach(edge => {
    const sourceNode = graph.nodes.find(n => n.id === edge.source);
    const targetNode = graph.nodes.find(n => n.id === edge.target);
    if (sourceNode?.cluster_label && targetNode?.cluster_label && sourceNode.cluster_label !== targetNode.cluster_label) {
        const edgeId = `${sourceNode.cluster_label}-${targetNode.cluster_label}`;
        if (!clusterEdges.find(e => e.id === edgeId)) {
            clusterEdges.push({ id: edgeId, source: sourceNode.cluster_label, target: targetNode.cluster_label, type: 'hard' });
            g.setEdge(sourceNode.cluster_label, targetNode.cluster_label);
        }
    }
  });

  dagre.layout(g);

  const finalClusters = clusters.map(cid => {
    const c = g.node(cid!);
    return {
      id: cid!,
      label: cid!,
      x: c.x,
      y: c.y,
      width: 300,
      height: 180,
      nodeCount: (c as any).nodeCount,
      completedCount: (c as any).completedCount
    };
  });

  return { clusters: finalClusters, edges: clusterEdges };
}

/**
 * Computes the detail view for a specific cluster.
 */
export function computeClusterDetailLayout(graph: AtlasGraph, clusterId: string): AtlasGraph {
  const g = new dagre.graphlib.Graph();
  g.setGraph({ rankdir: 'LR', ranksep: 120, nodesep: 80, marginx: 100, marginy: 100 });
  g.setDefaultEdgeLabel(() => ({}));

  const clusterNodes = graph.nodes.filter(n => n.cluster_label === clusterId);
  clusterNodes.forEach(node => {
    g.setNode(node.id, { width: 280, height: 70 });
  });

  const clusterEdges = graph.edges.filter(edge => 
    clusterNodes.some(n => n.id === edge.source) && clusterNodes.some(n => n.id === edge.target)
  );

  clusterEdges.forEach(edge => {
    g.setEdge(edge.source, edge.target);
  });

  dagre.layout(g);

  const nodes = clusterNodes.map(node => {
    const layoutNode = g.node(node.id);
    return { ...node, x: layoutNode.x, y: layoutNode.y };
  });

  return { nodes, edges: clusterEdges, clusters: [] };
}
