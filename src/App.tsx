import { useState, useEffect } from 'react';
import GalaxyGraph from './components/Galaxy/GalaxyGraph';
import LensUI from './components/Lens/LensUI';
import { fetchGalaxy } from './services/github';
import type { GalaxyData, GlyphNode } from './types/galaxy';
import { Loader2 } from 'lucide-react';

function App() {
  const [data, setData] = useState<GalaxyData | null>(null);
  const [hoveredNode, setHoveredNode] = useState<GlyphNode | null>(null);
  const [loading, setLoading] = useState(true);

  // Config: Target Repo
  // For demo, defaulting to a known repo or the user's current project if applicable
  const OWNER = 'facebook';
  const REPO = 'react';

  useEffect(() => {
    const loadGalaxy = async () => {
      setLoading(true);
      // You can change 'facebook'/'react' to any public repo to visualize
      const galaxy = await fetchGalaxy(OWNER, REPO);
      setData(galaxy);
      setLoading(false);
    };

    loadGalaxy();
  }, []);

  return (
    <div className="w-full h-screen bg-black relative overflow-hidden">
      {/* 3D Scene */}
      {data && (
        <GalaxyGraph
          data={data}
          onNodeClick={(node) => console.log('Flying to', node.name)}
          onNodeHover={setHoveredNode}
        />
      )}

      {/* Loading State */}
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center bg-black z-50">
          <div className="text-center">
            <Loader2 className="w-12 h-12 text-yellow-500 animate-spin mx-auto mb-4" />
            <h1 className="text-2xl text-yellow-500 font-mono tracking-widest">INITIALIZING SEQUENCE...</h1>
          </div>
        </div>
      )}

      {/* HUD Overlay */}
      <LensUI node={hoveredNode} />

      {/* Title / Controls */}
      <div className="absolute top-4 left-4 pointer-events-none">
        <h1 className="text-4xl text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-purple-600 font-bold tracking-tighter">
          GENESIS CODEX
        </h1>
        <p className="text-cyan-400 font-mono text-sm opacity-70">
          TARGET: {OWNER}/{REPO}
        </p>
      </div>
    </div>
  );
}

export default App;
