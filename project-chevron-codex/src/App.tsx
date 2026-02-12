import { useState } from 'react';
import { GalaxyGraph } from './components/Galaxy/GalaxyGraph';
import { HUD } from './components/UI/HUD';
import { GalaxyNode } from './types';

function App() {
  const [hoveredNode, setHoveredNode] = useState<GalaxyNode | null>(null);

  // Configuration from .env
  const owner = import.meta.env.VITE_GITHUB_OWNER || 'facebook';
  const repo = import.meta.env.VITE_GITHUB_REPO || 'react';

  return (
    <div className="w-full h-screen bg-cyber-black text-cyber-primary font-mono overflow-hidden relative">
      <div className="absolute top-4 left-4 z-10 pointer-events-none">
        <h1 className="text-4xl font-bold tracking-widest drop-shadow-[0_0_10px_rgba(125,249,255,0.8)]">
          THE CODEX
        </h1>
        <p className="text-sm opacity-80">System Ready</p>
      </div>

      <HUD node={hoveredNode} />

      <GalaxyGraph
        owner={owner}
        repo={repo}
        onNodeHover={setHoveredNode}
      />
    </div>
  );
}

export default App;
