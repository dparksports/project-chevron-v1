import React from 'react';
import type { GlyphNode } from '../../types/galaxy';
import { Shield, Box, FileCode, Folder } from 'lucide-react';

interface LensUIProps {
    node: GlyphNode | null;
}

const LensUI: React.FC<LensUIProps> = ({ node }) => {
    if (!node) return null;

    return (
        <div className="absolute top-4 right-4 w-80 p-6 lens-panel rounded-lg transition-opacity duration-300 pointer-events-none">
            <div className="flex items-center justify-between border-b border-yellow-500 pb-2 mb-4">
                <h2 className="text-2xl font-bold text-yellow-400 font-mono tracking-widest uppercase">
                    {node.sigil} {node.name}
                </h2>
                {node.type === 'tree' ? <Folder className="text-cyan-400" /> : <FileCode className="text-purple-400" />}
            </div>

            <div className="space-y-4">
                <div className="flex items-center space-x-2 text-cyan-300">
                    <Box size={16} />
                    <span className="font-mono text-sm">TYPE: {node.type.toUpperCase()}</span>
                </div>

                {node.constraints && node.constraints.length > 0 && (
                    <div>
                        <div className="flex items-center space-x-2 text-red-400 mb-2">
                            <Shield size={16} />
                            <span className="font-mono text-sm font-bold">CONSTRAINTS (MA'AT)</span>
                        </div>
                        <ul className="list-disc list-inside text-sm text-gray-300 font-mono">
                            {node.constraints.map((c, i) => (
                                <li key={i}>{c}</li>
                            ))}
                        </ul>
                    </div>
                )}

                <div className="pt-4 border-t border-gray-700">
                    <div className="text-xs text-gray-500 font-mono">
                        ID: {node.id}<br />
                        LINKS: {node.neighbors?.length || 0}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LensUI;
