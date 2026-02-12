import { Octokit } from 'octokit';
import type { GalaxyData, GlyphNode, BraidEdge } from '../types/galaxy';
import { parseHologram } from '../utils/hologramParser';

const octokit = new Octokit(); // Unauthenticated for public repos, will hit rate limits if heavy

export const fetchGalaxy = async (owner: string, repo: string, branch: string = 'main'): Promise<GalaxyData> => {
    const nodes: GlyphNode[] = [];
    const links: BraidEdge[] = [];

    try {
        // 1. Fetch the recursive file tree
        const { data } = await octokit.request('GET /repos/{owner}/{repo}/git/trees/{tree_sha}', {
            owner,
            repo,
            tree_sha: branch,
            recursive: 'true',
        });

        // 2. Process each item into a Glyph
        // We need to fetch _HOLOGRAM.md content for relevant directories/files if possible.
        // Optimization: For now, we only fetch _HOLOGRAM.md if we see it in the tree.

        // Map of path to node for linkage
        const nodeMap = new Map<string, GlyphNode>();

        for (const item of data.tree) {
            if (!item.path || !item.type) continue;

            const isTree = item.type === 'tree';
            const isBlob = item.type === 'blob';

            if (!isTree && !isBlob) continue;

            // Skip hidden files/directories except _HOLOGRAM
            if (item.path.startsWith('.') && !item.path.includes('_HOLOGRAM.md')) continue;

            const node: GlyphNode = {
                id: item.path,
                name: item.path.split('/').pop() || '?',
                type: isTree ? 'tree' : 'blob',
                sigil: isTree ? '📁' : '📄', // Default
                constraints: [],
                neighbors: [],
                url: item.url || '',
                val: isTree ? 20 : 5, // Size
            };

            nodeMap.set(item.path, node);
            nodes.push(node);

            // Link to parent
            const parentPath = item.path.substring(0, item.path.lastIndexOf('/'));
            if (parentPath && nodeMap.has(parentPath)) {
                links.push({ source: parentPath, target: item.path });
            }
        }

        // 3. Fetch Metadata (Optimization: Only fetch for root or select few to avoid API limits on demo)
        // PROPER IMPLEMENTATION: We would construct a batch request or fetch only when "flying" into a node.
        // FOR DEMO: Let's look for `_HOLOGRAM.md` files specifically and fetch them to update the parent folder's glyph.

        const hologramFiles = data.tree.filter((i) => i.path?.endsWith('_HOLOGRAM.md'));

        // Limitation: Fetching all _HOLOGRAM files might still hit limits. Let's fetch top 5 for demo.
        for (const holo of hologramFiles.slice(0, 5)) {
            if (!holo.url) continue;
            try {
                // Fetch blob content
                const { data: blob } = await octokit.request('GET /repos/{owner}/{repo}/git/blobs/{file_sha}', {
                    owner,
                    repo,
                    file_sha: holo.sha!,
                });

                // Decode base64
                const content = atob(blob.content.replace(/\n/g, ''));
                const metadata = parseHologram(content);

                if (metadata) {
                    // Find the directory this hologram belongs to
                    const dirPath = holo.path?.replace('/_HOLOGRAM.md', '') || '';
                    const targetNode = dirPath === '' ? nodes.find(n => n.id === '') : nodeMap.get(dirPath); // Root handling might be tricky if not explicit

                    // If _HOLOGRAM.md is at root, it's virtually "root"
                    if (holo.path === '_HOLOGRAM.md') {
                        // Apply to a virtual root node if we have one, or maybe the first node?
                        // Actually data.tree doesn't usually list the root itself as a node with path ""
                    }

                    if (targetNode) {
                        targetNode.sigil = metadata.sigil;
                        targetNode.constraints = metadata.constraints || [];
                    }
                }
            } catch (e) {
                console.warn(`Failed to fetch hologram ${holo.path}`, e);
            }
        }

    } catch (err) {
        console.error("Failed to fetch repo galaxy:", err);
    }

    return { nodes, links };
};
