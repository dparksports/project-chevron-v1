import yaml from 'js-yaml';
import { HologramMetadata } from '../types';

export const parseHologram = (content: string): HologramMetadata => {
    if (!content) return {};

    const frontmatterRegex = /^---\n([\s\S]*?)\n---/;
    const match = content.match(frontmatterRegex);

    if (match && match[1]) {
        try {
            const data = yaml.load(match[1]) as HologramMetadata;
            // Also extract description from body if needed, but for now just returning Metadata
            return data;
        } catch (e) {
            console.error('Failed to parse YAML frontmatter:', e);
        }
    }

    return {};
};
