import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GalaxyNode } from '../../types';
import { Terminal, Folder, FileCode } from 'lucide-react';

interface HUDProps {
    node: GalaxyNode | null;
}

export const HUD: React.FC<HUDProps> = ({ node }) => {
    return (
        <AnimatePresence>
            {node && (
                <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    className="absolute top-20 right-4 w-80 bg-cyber-dark/90 border border-cyber-primary p-4 rounded-lg shadow-[0_0_20px_rgba(125,249,255,0.2)] backdrop-blur-sm"
                >
                    <div className="flex items-center gap-2 mb-4 border-b border-cyber-primary/30 pb-2">
                        {node.type === 'tree' ? (
                            <Folder className="text-cyber-accent w-5 h-5" />
                        ) : (
                            <FileCode className="text-cyber-primary w-5 h-5" />
                        )}
                        <h2 className="text-lg font-bold text-cyber-primary truncate">
                            {node.name}
                        </h2>
                    </div>

                    <div className="space-y-3">
                        <div className="flex justify-between text-xs text-gray-400">
                            <span>PATH</span>
                            <span className="font-mono text-emerald-400 truncate max-w-[150px]">
                                {node.path}
                            </span>
                        </div>

                        {node.metadata?.sigil && (
                            <div className="flex justify-between text-xs text-gray-400">
                                <span>SIGIL</span>
                                <span className="font-mono text-cyber-secondary text-2xl">
                                    {node.metadata.sigil}
                                </span>
                            </div>
                        )}

                        <div className="bg-black/50 p-2 rounded border border-cyber-primary/20">
                            <div className="flex items-center gap-2 text-xs text-cyber-accent mb-1">
                                <Terminal size={12} />
                                <span>CONSTRAINTS</span>
                            </div>
                            <ul className="text-xs space-y-1 font-mono text-gray-300">
                                {node.metadata?.constraints?.map((c, i) => (
                                    <li key={i} className="flex gap-2">
                                        <span className="text-cyber-primary">{'>'}</span>
                                        {c}
                                    </li>
                                )) || <li className="italic opacity-50">No constraints detected.</li>}
                            </ul>
                        </div>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};
