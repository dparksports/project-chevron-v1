import yaml from 'js-yaml';
import type { HologramMetadata } from '../types/galaxy';



export const parseHologram = (content: string): HologramMetadata | null => {
    try {
        const frontmatterRegex = /^---\n([\s\S]*?)\n---/;
        const match = content.match(frontmatterRegex);

        if (match && match[1]) {
            const parsed = yaml.load(match[1]) as Partial<HologramMetadata>;
            return {
                sigil: parsed.sigil || '?',
                spatial_vector: parsed.spatial_vector,
                constraints: parsed.constraints || [],
                braids: parsed.braids || {},
            };
        }
    } catch (e) {
        console.warn('Failed to parse hologram:', e);
    }
    return null;
};

export const defaultUnknownGlyph = (type: 'blob' | 'tree'): HologramMetadata => ({
    sigil: type === 'tree' ? '📁' : '📄', // Simple fallback, will be glowing primitive in 3D
    constraints: [],
    braids: {},
});
