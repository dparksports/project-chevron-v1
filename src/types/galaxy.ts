export interface HologramConstraints {
    description: string;
}

export interface HologramMetadata {
    sigil: string;
    spatial_vector?: [number, number, number];
    constraints?: string[];
    braids?: Record<string, string>; // Path -> Description
}

export interface GlyphNode {
    id: string; // Full path
    name: string;
    type: 'blob' | 'tree'; // File | Directory
    sigil: string; // Default or from _HOLOGRAM.md
    constraints: string[];
    neighbors: string[]; // Braids/Links
    url: string; // GitHub API URL
    children?: GlyphNode[];
    val?: number; // Visual size
    color?: string;
    x?: number;
    y?: number;
    z?: number;
}

export interface BraidEdge {
    source: string;
    target: string;
    description?: string;
}

export interface GalaxyData {
    nodes: GlyphNode[];
    links: BraidEdge[];
}
