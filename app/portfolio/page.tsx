'use client';

import React, { useState, useEffect } from 'react';
import { Canvas } from '@/lib/types';
import Link from 'next/link';
import { 
    Layout, 
    Filter, 
    Search, 
    ArrowUpRight, 
    BarChart3, 
    Clock, 
    User,
    ChevronRight,
    TrendingUp,
    AlertCircle
} from 'lucide-react';

export default function PortfolioMap() {
    const [canvases, setCanvases] = useState<Canvas[]>([]);
    const [filter, setFilter] = useState<'all' | 'ideation' | 'validation' | 'scaling'>('all');
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        const saved = localStorage.getItem('strategyzer_canvases');
        if (saved) {
            setCanvases(JSON.parse(saved));
        }
    }, []);

    const filteredCanvases = canvases.filter(canvas => {
        const matchesFilter = filter === 'all' || canvas.status === filter;
        const matchesSearch = canvas.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            canvas.description.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesFilter && matchesSearch;
    });

    const stats = {
        total: canvases.length,
        ideation: canvases.filter(c => c.status === 'ideation').length,
        validation: canvases.filter(c => c.status === 'validation').length,
        scaling: canvases.filter(c => c.status === 'scaling').length,
    };

    return (
        <div className="max-w-7xl mx-auto px-4 py-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Portfolio Map</h1>
                    <p className="text-gray-500">Manage and track your business model initiatives across different stages.</p>
                </div>
                <Link 
                    href="/"
                    className="inline-flex items-center gap-2 bg-white border border-gray-200 px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-50 transition"
                >
                    <ChevronRight size={16} className="rotate-180" /> Back to Dashboard
                </Link>
            </div>

            {/* Stats Overview */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
                <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                            <BarChart3 size={20} />
                        </div>
                        <span className="text-sm font-medium text-gray-500">Total Projects</span>
                    </div>
                    <div className="text-2xl font-bold">{stats.total}</div>
                </div>
                <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 bg-yellow-50 text-yellow-600 rounded-lg">
                            <Clock size={20} />
                        </div>
                        <span className="text-sm font-medium text-gray-500">Ideation</span>
                    </div>
                    <div className="text-2xl font-bold">{stats.ideation}</div>
                </div>
                <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 bg-purple-50 text-purple-600 rounded-lg">
                            <TrendingUp size={20} />
                        </div>
                        <span className="text-sm font-medium text-gray-500">Validation</span>
                    </div>
                    <div className="text-2xl font-bold">{stats.validation}</div>
                </div>
                <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 bg-green-50 text-green-600 rounded-lg">
                            <ArrowUpRight size={20} />
                        </div>
                        <span className="text-sm font-medium text-gray-500">Scaling</span>
                    </div>
                    <div className="text-2xl font-bold">{stats.scaling}</div>
                </div>
            </div>

            {/* Filters & Search */}
            <div className="flex flex-col md:flex-row gap-4 mb-6 bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input 
                        type="text" 
                        placeholder="Search initiatives..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                    />
                </div>
                <div className="flex items-center gap-2">
                    <Filter size={18} className="text-gray-400" />
                    <select 
                        value={filter}
                        onChange={(e) => setFilter(e.target.value as any)}
                        className="border border-gray-200 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 transition bg-transparent"
                    >
                        <option value="all">All Stages</option>
                        <option value="ideation">Ideation</option>
                        <option value="validation">Validation</option>
                        <option value="scaling">Scaling</option>
                    </select>
                </div>
            </div>

            {/* Initiatives Grid */}
            <div className="grid gap-6">
                {filteredCanvases.length === 0 ? (
                    <div className="text-center py-20 bg-gray-50 rounded-2xl border-2 border-dashed">
                        <AlertCircle className="mx-auto text-gray-400 mb-3" size={48} />
                        <h3 className="text-xl font-medium text-gray-900">No initiatives found</h3>
                        <p className="text-gray-500">Try adjusting your filters or search query.</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full border-separate border-spacing-y-2">
                            <thead>
                                <tr className="text-left text-xs uppercase tracking-wider text-gray-500 font-bold px-4">
                                    <th className="pb-4 pl-4">Initiative Name</th>
                                    <th className="pb-4">Status</th>
                                    <th className="pb-4">Priority</th>
                                    <th className="pb-4">Last Updated</th>
                                    <th className="pb-4 pr-4 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredCanvases.map(canvas => (
                                    <tr key={canvas.id} className="bg-white hover:bg-gray-50 transition-colors shadow-sm rounded-lg overflow-hidden border border-gray-100">
                                        <td className="py-4 pl-4 rounded-l-xl border-y border-l">
                                            <div className="font-bold text-gray-900">{canvas.name}</div>
                                            <div className="text-xs text-gray-500 truncate max-w-xs">{canvas.description}</div>
                                        </td>
                                        <td className="py-4 border-y">
                                            <span className={`text-[10px] uppercase font-bold px-2 py-1 rounded shadow-sm ${
                                                canvas.status === 'ideation' ? 'bg-yellow-100 text-yellow-700' :
                                                canvas.status === 'validation' ? 'bg-purple-100 text-purple-700' :
                                                'bg-green-100 text-green-700'
                                            }`}>
                                                {canvas.status}
                                            </span>
                                        </td>
                                        <td className="py-4 border-y">
                                            <span className={`flex items-center gap-1 text-xs font-medium ${
                                                canvas.strategicPriority === 'high' ? 'text-red-600' :
                                                canvas.strategicPriority === 'medium' ? 'text-blue-600' :
                                                'text-gray-500'
                                            }`}>
                                                <div className={`w-2 h-2 rounded-full ${
                                                    canvas.strategicPriority === 'high' ? 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]' :
                                                    canvas.strategicPriority === 'medium' ? 'bg-blue-500' :
                                                    'bg-gray-400'
                                                }`} />
                                                {canvas.strategicPriority}
                                            </span>
                                        </td>
                                        <td className="py-4 border-y">
                                            <div className="text-sm text-gray-600">{new Date(canvas.updatedAt).toLocaleDateString()}</div>
                                        </td>
                                        <td className="py-4 pr-4 text-right rounded-r-xl border-y border-r">
                                            <Link 
                                                href={`/canvas/${canvas.id}`}
                                                className="text-blue-600 hover:text-blue-800 font-medium text-sm inline-flex items-center gap-1"
                                            >
                                                Edit <ChevronRight size={14} />
                                            </Link>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}
