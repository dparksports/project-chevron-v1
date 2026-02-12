export interface HologramMetadata {
    sigil?: string;
    constraints?: string[];
    braids?: string[]; // Links to other nodes
    description?: string;
    color?: string;
}

export interface GalaxyNode {
    id: string;
    name: string;
    path: string;
    type: 'tree' | 'blob'; // folder | file
    size?: number;
    metadata?: HologramMetadata;
    // ForceGraph3D props
    x?: number;
    y?: number;
    z?: number;
    vx?: number;
    vy?: number;
    vz?: number;
    sigil?: string;
    color?: string;
}

export interface GalaxyLink {
    source: string;
    target: string;
    value?: number;
}

export interface GalaxyData {
    nodes: GalaxyNode[];
    links: GalaxyLink[];
}
