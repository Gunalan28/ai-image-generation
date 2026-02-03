'use client';

import { useState, useEffect } from 'react';
import { Sparkles, Download, Settings, X, Key, Loader2, RotateCcw, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function ImageGenerator() {
    const [prompt, setPrompt] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [generatedImage, setGeneratedImage] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [showSettings, setShowSettings] = useState(false);
    const [apiKey, setApiKey] = useState('');

    useEffect(() => {
        const storedKey = localStorage.getItem('pollinations_api_key');
        if (storedKey) setApiKey(storedKey);
    }, []);

    const saveApiKey = (key: string) => {
        const trimmedKey = key.trim();
        setApiKey(trimmedKey);
        localStorage.setItem('pollinations_api_key', trimmedKey);
    };

    const handleGenerate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!prompt.trim()) return;

        if (!apiKey.trim()) {
            setShowSettings(true);
            setError("Please add your API key in settings first");
            return;
        }

        setIsLoading(true);
        setError(null);
        setGeneratedImage(null);

        try {
            const response = await fetch('/api/generate', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': apiKey ? `Bearer ${apiKey}` : ''
                },
                body: JSON.stringify({ prompt })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Failed to generate image');
            }

            setGeneratedImage(data.imageUrl);
            setIsLoading(false);

        } catch (err: any) {
            setError(err.message || 'Something went wrong');
            setIsLoading(false);
        }
    };

    return (
        <>
            {/* Settings Modal */}
            <AnimatePresence>
                {showSettings && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/20 backdrop-blur-sm">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="bg-card rounded-2xl shadow-2xl w-full max-w-md overflow-hidden border"
                        >
                            <div className="p-6 border-b flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center">
                                        <Key className="w-5 h-5 text-purple-600" />
                                    </div>
                                    <div>
                                        <h3 className="font-semibold text-lg">API Settings</h3>
                                        <p className="text-sm text-muted-foreground">Configure your access</p>
                                    </div>
                                </div>
                                <button
                                    onClick={() => setShowSettings(false)}
                                    className="p-2 hover:bg-muted rounded-lg transition-colors"
                                >
                                    <X className="w-5 h-5" />
                                </button>
                            </div>
                            <div className="p-6 space-y-4">
                                <div>
                                    <label className="block text-sm font-medium mb-2">API Key</label>
                                    <input
                                        type="password"
                                        value={apiKey}
                                        onChange={(e) => saveApiKey(e.target.value)}
                                        placeholder="Enter your API key..."
                                        className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all bg-background"
                                    />
                                </div>
                                <div className="bg-muted border rounded-lg p-4">
                                    <p className="text-sm text-foreground/80">
                                        Get your free API key from{' '}
                                        <a
                                            href="https://pollinations.ai"
                                            target="_blank"
                                            className="font-medium underline hover:text-primary"
                                        >
                                            the provider
                                        </a>
                                    </p>
                                </div>
                                <button
                                    onClick={() => setShowSettings(false)}
                                    className="w-full bg-purple-600 text-white py-3 rounded-lg font-medium hover:bg-purple-700 transition-colors"
                                >
                                    Save Settings
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Main Interface */}
            <div className="max-w-5xl mx-auto">
                <div className="grid lg:grid-cols-3 gap-6">

                    {/* Input Panel */}
                    <div className="lg:col-span-1 space-y-4">
                        <div className="card-gradient rounded-2xl shadow-soft border p-6">
                            <div className="flex items-center justify-between mb-4">
                                <h2 className="font-semibold text-lg">Create</h2>
                                <button
                                    onClick={() => setShowSettings(true)}
                                    className="p-2 hover:bg-muted rounded-lg transition-colors"
                                    title="Settings"
                                >
                                    <Settings className="w-5 h-5 text-muted-foreground" />
                                </button>
                            </div>

                            <form onSubmit={handleGenerate} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium mb-2">Describe your image</label>
                                    <textarea
                                        value={prompt}
                                        onChange={(e) => setPrompt(e.target.value)}
                                        placeholder="A serene mountain landscape at sunset..."
                                        className="w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none resize-none h-32 transition-all bg-background"
                                    />
                                </div>

                                <button
                                    type="submit"
                                    disabled={isLoading || !prompt.trim()}
                                    className="w-full bg-gradient-to-r from-purple-600 to-blue-600 text-white py-3 rounded-xl font-medium hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                >
                                    {isLoading ? (
                                        <>
                                            <Loader2 className="w-5 h-5 animate-spin" />
                                            Generating...
                                        </>
                                    ) : (
                                        <>
                                            <Sparkles className="w-5 h-5" />
                                            Generate Image
                                        </>
                                    )}
                                </button>
                            </form>

                            {error && (
                                <motion.div
                                    initial={{ opacity: 0, y: -10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2"
                                >
                                    <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                                    <p className="text-sm text-red-800">{error}</p>
                                </motion.div>
                            )}
                        </div>

                        {/* Tips Card */}
                        <div className="card-gradient rounded-2xl shadow-soft border p-6">
                            <h3 className="font-semibold mb-3">💡 Tips</h3>
                            <ul className="space-y-2 text-sm text-muted-foreground">
                                <li>• Be specific with details</li>
                                <li>• Mention style (realistic, cartoon, etc.)</li>
                                <li>• Describe lighting and mood</li>
                                <li>• Add artistic references</li>
                            </ul>
                        </div>
                    </div>

                    {/* Preview Panel */}
                    <div className="lg:col-span-2">
                        <div className="card-gradient rounded-2xl shadow-medium border overflow-hidden min-h-[500px] flex flex-col">

                            <div className="flex-1 bg-muted/30 flex items-center justify-center p-8">
                                <AnimatePresence mode="wait">
                                    {isLoading ? (
                                        <motion.div
                                            key="loading"
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            exit={{ opacity: 0 }}
                                            className="text-center"
                                        >
                                            <div className="w-16 h-16 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin mx-auto mb-4"></div>
                                            <p className="text-muted-foreground font-medium">Creating your image...</p>
                                            <p className="text-sm text-muted-foreground/80 mt-2">This may take a few seconds</p>
                                        </motion.div>
                                    ) : generatedImage ? (
                                        <motion.div
                                            key="image"
                                            initial={{ opacity: 0, scale: 0.95 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            className="w-full"
                                        >
                                            <img
                                                src={generatedImage}
                                                alt="Generated"
                                                className="w-full h-auto rounded-lg shadow-lg"
                                            />
                                        </motion.div>
                                    ) : (
                                        <motion.div
                                            key="empty"
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            className="text-center"
                                        >
                                            <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                                                <Sparkles className="w-10 h-10 text-muted-foreground" />
                                            </div>
                                            <h3 className="font-semibold text-lg mb-2">Ready to create</h3>
                                            <p className="text-muted-foreground">Enter a description and click generate</p>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>

                            {/* Action Bar */}
                            {generatedImage && !isLoading && (
                                <div className="border-t p-4 bg-card/50 flex justify-between items-center">
                                    <button
                                        onClick={() => { setGeneratedImage(null); setPrompt(''); }}
                                        className="px-4 py-2 text-foreground/80 hover:bg-muted rounded-lg transition-colors flex items-center gap-2"
                                    >
                                        <RotateCcw className="w-4 h-4" />
                                        New Image
                                    </button>
                                    <a
                                        href={generatedImage}
                                        download={`image-${Date.now()}.jpg`}
                                        className="px-6 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors flex items-center gap-2 font-medium"
                                    >
                                        <Download className="w-4 h-4" />
                                        Download
                                    </a>
                                </div>
                            )}

                        </div>
                    </div>

                </div>
            </div>
        </>
    );
}
