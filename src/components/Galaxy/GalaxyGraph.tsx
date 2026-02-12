import React, { useRef, useEffect } from 'react';
import ForceGraph3D from 'react-force-graph-3d';
import * as THREE from 'three';
import type { GalaxyData, GlyphNode } from '../../types/galaxy';

interface GalaxyGraphProps {
    data: GalaxyData;
    onNodeClick: (node: GlyphNode) => void;
    onNodeHover: (node: GlyphNode | null) => void;
}

const GalaxyGraph: React.FC<GalaxyGraphProps> = ({ data, onNodeClick, onNodeHover }) => {
    const fgRef = useRef<any>(null);

    // Cyber-Egyptian Palette
    const colors = {
        folder: '#FFD700', // Gold
        file: '#9D00FF',   // Neon Violet
        link: '#00FFFF',   // Cyan/Hologram
        fog: '#000000'     // Void
    };

    useEffect(() => {
        // Add Fog for "Distance Fade"
        if (fgRef.current) {
            const scene = fgRef.current.scene();
            scene.fog = new THREE.FogExp2(colors.fog, 0.002);
            scene.background = new THREE.Color(colors.fog);
        }
    }, []);

    return (
        <ForceGraph3D
            ref={fgRef}
            graphData={data}
            nodeLabel="name"
            nodeColor={(node: any) => (node.type === 'tree' ? colors.folder : colors.file)}
            nodeVal="val"

            // Custom Node Object (Glowing Spheres/Cubes)
            nodeThreeObject={(node: any) => {
                const isTree = node.type === 'tree';
                const color = isTree ? colors.folder : colors.file;
                const geometry = isTree
                    ? new THREE.SphereGeometry(node.val)
                    : new THREE.BoxGeometry(node.val, node.val, node.val);

                const material = new THREE.MeshPhongMaterial({
                    color: color,
                    emissive: color,
                    emissiveIntensity: 0.8,
                    transparent: true,
                    opacity: 0.9,
                    shininess: 100
                });

                return new THREE.Mesh(geometry, material);
            }}

            // Connections (Braids)
            linkColor={() => colors.link}
            linkWidth={0.5}
            linkDirectionalParticles={2}
            linkDirectionalParticleWidth={1}

            // Interaction
            onNodeClick={(node) => {
                // Fly to node logic
                const distance = 40;
                const distRatio = 1 + distance / Math.hypot(node.x!, node.y!, node.z!);

                fgRef.current?.cameraPosition(
                    { x: node.x! * distRatio, y: node.y! * distRatio, z: node.z! * distRatio }, // new position
                    { x: node.x!, y: node.y!, z: node.z! }, // lookAt ({ x, y, z })
                    3000  // ms transition duration
                );
                onNodeClick(node as GlyphNode);
            }}
            onNodeHover={(node) => onNodeHover(node as GlyphNode | null)}

            // Config
            backgroundColor={colors.fog}
            showNavInfo={false}
        />
    );
};

export default GalaxyGraph;
