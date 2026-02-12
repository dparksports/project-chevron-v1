import React, { useEffect, useRef, useState, useCallback } from 'react';
import ForceGraph3D from 'react-force-graph-3d';
import { GithubService } from '../../services/GithubService';
import { parseHologram } from '../../utils/HologramParser';
import { GalaxyNode, GalaxyLink, GalaxyData } from '../../types';
import * as THREE from 'three';

interface GalaxyGraphProps {
    owner: string;
    repo: string;
    onNodeHover: (node: GalaxyNode | null) => void;
}

const githubService = new GithubService(import.meta.env.VITE_GITHUB_TOKEN);

export const GalaxyGraph: React.FC<GalaxyGraphProps> = ({ owner, repo, onNodeHover }) => {
    const fgRef = useRef<any>();
    const [graphData, setGraphData] = useState<GalaxyData>({ nodes: [], links: [] });

    // Live Data FETCHING ENABLED




    useEffect(() => {
        // Add Lighting & Camera
        if (fgRef.current) {
            const scene = fgRef.current.scene();

            // Lights
            const ambient = new THREE.AmbientLight(0xffffff, 1.5);
            scene.add(ambient);
            const point = new THREE.PointLight(0xffffff, 1);
            point.position.set(10, 10, 10);
            scene.add(point);

            // Fog
            scene.fog = new THREE.Fog('#0a0a0f', 50, 400);

            // Stars
            const starGeometry = new THREE.BufferGeometry();
            const starsCount = 5000;
            const posArray = new Float32Array(starsCount * 3);
            for (let i = 0; i < starsCount * 3; i++) {
                posArray[i] = (Math.random() - 0.5) * 600;
            }
            starGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
            const starMaterial = new THREE.PointsMaterial({
                size: 0.2,
                color: 0xffffff,
                transparent: true,
                opacity: 0.8
            });
            const starMesh = new THREE.Points(starGeometry, starMaterial);
            scene.add(starMesh);

            fgRef.current.cameraPosition({ x: 0, y: 0, z: 50 });
        }

        const fetchData = async () => {
            try {
                const tree = await githubService.fetchRepoTree(owner, repo);

                const nodes: GalaxyNode[] = [];
                const links: GalaxyLink[] = [];
                const pathMap = new Map<string, GalaxyNode>();

                // 1. Process Nodes
                // Identify root
                const rootId = 'root';
                const rootNode: GalaxyNode = { id: rootId, name: repo, path: '', type: 'tree', x: 0, y: 0, z: 0 };
                nodes.push(rootNode);
                pathMap.set('', rootNode);

                // Identify Holograms to fetch
                const hologramRequests: Promise<void>[] = [];

                tree.forEach((item: any) => {
                    if (!item.path) return;

                    // Check for _HOLOGRAM.md
                    if (item.path.endsWith('_HOLOGRAM.md')) {
                        const parentPath = item.path.replace('/_HOLOGRAM.md', '').replace('_HOLOGRAM.md', '');
                        // If implicit root
                        const targetPath = parentPath === item.path ? '' : parentPath;

                        // Queue fetch
                        hologramRequests.push((async () => {
                            const content = await githubService.fetchFileContent(owner, repo, item.path);
                            const metadata = parseHologram(content);
                            // We'll attach this to the node later, but we need to know which node
                            // Store in a temp map or just modify the node if it exists
                            // We can't guarantee node exists yet, so maybe store in map: path -> metadata
                            // Actually, let's wait for node creation then apply.
                            // But efficient way:
                            // Just return { path: targetPath, metadata }
                            return { path: targetPath, metadata };
                        })().then((res: any) => {
                            if (res) {
                                // Find node and attach
                                // Will do after connection
                                return res;
                            }
                        }));
                        return; // Don't create a node for the hologram file itself
                    }

                    const parts = item.path.split('/');
                    const name = parts[parts.length - 1];
                    const node: GalaxyNode = {
                        id: item.path,
                        name: name,
                        path: item.path,
                        type: item.type === 'tree' ? 'tree' : 'blob',
                        size: item.size
                    };
                    nodes.push(node);
                    pathMap.set(item.path, node);
                });

                // 2. Process Links
                tree.forEach((item: any) => {
                    if (!item.path || item.path.endsWith('_HOLOGRAM.md')) return;
                    const parts = item.path.split('/');
                    const parentPath = parts.slice(0, parts.length - 1).join('/');

                    const parentId = parentPath === '' ? rootId : parentPath;

                    // Ensure parent exists (it should if tree is consistent)
                    if (pathMap.has(parentId)) {
                        links.push({ source: parentId, target: item.path });
                    } else if (parentId === rootId) {
                        links.push({ source: rootId, target: item.path });
                    }
                });

                // 3. Process Holograms
                const hologramResults = await Promise.all(hologramRequests);
                hologramResults.forEach((res: any) => {
                    if (!res) return;
                    const node = pathMap.get(res.path);
                    if (node) {
                        node.metadata = res.metadata;
                        // Apply metadata to node visual properties
                        if (node.metadata?.sigil) node.sigil = node.metadata.sigil;
                        if (node.metadata?.color) node.color = node.metadata.color;
                    }
                });

                setGraphData({ nodes, links });
            } catch (error) {
                console.error("Failed to load galaxy:", error);
            }
        };
        fetchData();
    }, [owner, repo]);


    const nodeThreeObject = useCallback((node: any) => {
        const obj = new THREE.Group();

        // Check for Sigil
        if (node.sigil) {
            // Render Sigil
            // Using @react-three/drei Text is tricky inside vanilla THREE callback
            // force-graph-3d expects a THREE.Object3D. 
            // We can use a Sprite or create a Mesh with TextGeometry.
            // But importing TextGeometry adds bundle size. 
            // Easiest: CanvasTexture on a Sprite.

            const canvas = document.createElement('canvas');
            canvas.width = 64;
            canvas.height = 64;
            const ctx = canvas.getContext('2d');
            if (ctx) {
                ctx.fillStyle = '#ff00ff';
                ctx.font = '40px Courier';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText(node.sigil, 32, 32);
            }
            const texture = new THREE.CanvasTexture(canvas);
            const material = new THREE.SpriteMaterial({ map: texture, transparent: true });
            const sprite = new THREE.Sprite(material);
            sprite.scale.set(10, 10, 1);
            obj.add(sprite);

            // Add faint glow sphere behind
            const geom = new THREE.SphereGeometry(2, 16, 16);
            const mat = new THREE.MeshBasicMaterial({ color: '#ff00ff', transparent: true, opacity: 0.2, wireframe: true });
            obj.add(new THREE.Mesh(geom, mat));

            return obj;
        }

        // Default Geometry
        let mesh;
        if (node.type === 'tree') {
            // Sphere (Star)
            const geom = new THREE.SphereGeometry(node.id === 'root' ? 6 : 3, 32, 32);
            const mat = new THREE.MeshStandardMaterial({
                color: node.color || '#ffdf00', // Gold
                emissive: '#ffaa00',
                emissiveIntensity: 0.5,
                roughness: 0.2,
                metalness: 0.8
            });
            mesh = new THREE.Mesh(geom, mat);
        } else {
            // Cube (Planet)
            const geom = new THREE.BoxGeometry(1.5, 1.5, 1.5);
            const mat = new THREE.MeshStandardMaterial({
                color: node.color || '#7df9ff', // Cyan
                transparent: true,
                opacity: 0.6,
                wireframe: false
            });
            mesh = new THREE.Mesh(geom, mat);
        }
        obj.add(mesh);

        return obj;
    }, []);

    return (
        <ForceGraph3D
            ref={fgRef}
            graphData={graphData}
            nodeLabel="name"
            nodeThreeObject={nodeThreeObject}
            linkColor={() => '#ffd700'}
            linkWidth={0.5}
            linkOpacity={0.3}
            backgroundColor="#00000000" // Transparent
            showNavInfo={false}
            onNodeClick={node => {
                // Flight animation
                const distance = 40;
                const distRatio = 1 + distance / Math.hypot(node.x, node.y, node.z);

                fgRef.current.cameraPosition(
                    { x: node.x * distRatio, y: node.y * distRatio, z: node.z * distRatio }, // new position
                    node, // lookAt ({ x, y, z })
                    3000  // ms transition duration
                );
            }}
            onNodeHover={(node) => onNodeHover(node ? (node as GalaxyNode) : null)}

        />
    );
};
