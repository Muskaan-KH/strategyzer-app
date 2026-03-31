'use client';

import React, { useState, useEffect } from 'react';
import { TeamMember } from '@/lib/types';
import { 
    Users, 
    Plus, 
    Trash2, 
    Mail, 
    Briefcase,
    CheckCircle2,
    MessageSquare,
    ChevronLeft,
    TrendingUp,
    Shield
} from 'lucide-react';
import Link from 'next/link';

export default function TeamAlignmentMap() {
    const [members, setMembers] = useState<TeamMember[]>([]);
    const [isAdding, setIsAdding] = useState(false);
    const [newMember, setNewMember] = useState<Partial<TeamMember>>({
        name: '',
        role: '',
        email: '',
        responsibilities: [],
        decisions: []
    });

    useEffect(() => {
        const saved = localStorage.getItem('strategyzer_team');
        if (saved) {
            setMembers(JSON.parse(saved));
        }
    }, []);

    const saveTeam = (updatedMembers: TeamMember[]) => {
        setMembers(updatedMembers);
        localStorage.setItem('strategyzer_team', JSON.stringify(updatedMembers));
    };

    const handleAddMember = () => {
        if (newMember.name && newMember.role) {
            const member: TeamMember = {
                id: Math.random().toString(36).substr(2, 9),
                name: newMember.name!,
                role: newMember.role!,
                email: newMember.email || '',
                responsibilities: newMember.responsibilities || [],
                decisions: newMember.decisions || [],
            };
            saveTeam([...members, member]);
            setIsAdding(false);
            setNewMember({ name: '', role: '', email: '', responsibilities: [], decisions: [] });
        }
    };

    const deleteMember = (id: string) => {
        saveTeam(members.filter(m => m.id !== id));
    };

    return (
        <div className="max-w-7xl mx-auto px-4 py-8">
             <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Team Alignment Map</h1>
                    <p className="text-gray-500">Define roles, responsibilities, and decision-making authority.</p>
                </div>
                <div className="flex gap-3">
                    <button 
                        onClick={() => setIsAdding(true)}
                        className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
                    >
                        <Plus size={18} /> Add Member
                    </button>
                    <Link 
                        href="/"
                        className="inline-flex items-center gap-2 bg-white border border-gray-200 px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-50 transition"
                    >
                         Dashboard
                    </Link>
                </div>
            </div>

            <div className="grid lg:grid-cols-3 gap-8">
                {/* Team Members List */}
                <div className="lg:col-span-1 space-y-4">
                    <h2 className="text-xl font-bold border-b pb-2 flex items-center gap-2">
                        <Users className="text-blue-600" size={20} /> Team Members
                    </h2>
                    
                    {members.map(member => (
                        <div key={member.id} className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition group overflow-hidden">
                            <div className="flex justify-between items-start mb-3">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-bold">
                                        {member.name[0]}
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-gray-900">{member.name}</h3>
                                        <p className="text-xs text-gray-500">{member.role}</p>
                                    </div>
                                </div>
                                <button 
                                    onClick={() => deleteMember(member.id)}
                                    className="p-1.5 text-red-500 opacity-0 group-hover:opacity-100 transition hover:bg-red-50 rounded"
                                >
                                    <Trash2 size={16} />
                                </button>
                            </div>
                            <div className="text-xs text-gray-600 flex flex-col gap-1.5">
                                <span className="flex items-center gap-2 truncate"><Mail size={12} className="text-gray-400" /> {member.email}</span>
                            </div>
                        </div>
                    ))}

                    {isAdding && (
                        <div className="bg-white p-5 rounded-xl border-2 border-blue-200 shadow-lg">
                            <h3 className="font-bold mb-4">New Team Member</h3>
                            <div className="space-y-3">
                                <input 
                                    type="text" 
                                    placeholder="Name"
                                    className="w-full text-sm border-gray-200 rounded-lg p-2 focus:ring-blue-500"
                                    value={newMember.name}
                                    onChange={e => setNewMember({...newMember, name: e.target.value})}
                                />
                                <input 
                                    type="text" 
                                    placeholder="Role"
                                    className="w-full text-sm border-gray-200 rounded-lg p-2 focus:ring-blue-500"
                                    value={newMember.role}
                                    onChange={e => setNewMember({...newMember, role: e.target.value})}
                                />
                                <input 
                                    type="email" 
                                    placeholder="Email"
                                    className="w-full text-sm border-gray-200 rounded-lg p-2 focus:ring-blue-500"
                                    value={newMember.email}
                                    onChange={e => setNewMember({...newMember, email: e.target.value})}
                                />
                                <div className="flex gap-2 pt-2">
                                    <button 
                                        onClick={handleAddMember}
                                        className="flex-1 bg-blue-600 text-white py-2 rounded-lg text-sm font-medium hover:bg-blue-700"
                                    >
                                        Save
                                    </button>
                                    <button 
                                        onClick={() => setIsAdding(false)}
                                        className="flex-1 bg-gray-100 text-gray-600 py-2 rounded-lg text-sm font-medium hover:bg-gray-200"
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* RACI Matrix & Alignment Details */}
                <div className="lg:col-span-2 space-y-8">
                     <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                        <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                            <Shield className="text-purple-600" size={20} /> Decision Making Authority
                        </h2>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="text-xs uppercase text-gray-500 font-bold">
                                    <tr>
                                        <th className="pb-4">Member</th>
                                        <th className="pb-4">Core Decision Authority</th>
                                        <th className="pb-4">Alignment Status</th>
                                    </tr>
                                </thead>
                                <tbody className="text-sm">
                                    {members.length === 0 ? (
                                        <tr><td colSpan={3} className="py-8 text-center text-gray-400 italic">No members added to the team yet.</td></tr>
                                    ) : (
                                        members.map(m => (
                                            <tr key={m.id} className="border-t border-gray-50">
                                                <td className="py-4">
                                                    <div className="font-bold text-gray-900">{m.name}</div>
                                                    <div className="text-xs text-gray-500">{m.role}</div>
                                                </td>
                                                <td className="py-4 text-gray-600 max-w-xs">{m.decisions.length > 0 ? m.decisions.join(', ') : 'No specific authority defined'}</td>
                                                <td className="py-4">
                                                    <span className="inline-flex items-center gap-1.5 text-green-600 font-medium text-xs bg-green-50 px-2.5 py-1 rounded-full">
                                                        <CheckCircle2 size={12} /> Aligned
                                                    </span>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                     </section>

                     <section className="grid md:grid-cols-2 gap-6">
                        <div className="bg-blue-600 rounded-2xl p-6 text-white shadow-xl shadow-blue-500/20 relative overflow-hidden">
                            <MessageSquare className="absolute -right-4 -bottom-4 text-white/10" size={120} />
                            <h3 className="text-lg font-bold mb-2 flex items-center gap-2">
                                <MessageSquare size={20} /> Communication Flow
                            </h3>
                            <p className="text-blue-100 text-sm mb-4 italic">How the team shares information and aligns.</p>
                             <ul className="text-sm space-y-2 relative">
                                <li className="flex items-center gap-2 bg-white/10 p-2 rounded-lg backdrop-blur-sm">
                                    <div className="w-1.5 h-1.5 bg-white rounded-full" /> Daily Sync: 9:00 AM
                                </li>
                                <li className="flex items-center gap-2 bg-white/10 p-2 rounded-lg backdrop-blur-sm">
                                    <div className="w-1.5 h-1.5 bg-white rounded-full" /> Weekly Strategic Review: Fridays
                                </li>
                             </ul>
                        </div>

                        <div className="bg-gray-900 rounded-2xl p-6 text-white shadow-xl relative overflow-hidden">
                            <Briefcase className="absolute -right-4 -bottom-4 text-white/5" size={120} />
                            <h3 className="text-lg font-bold mb-2 flex items-center gap-2 text-blue-400">
                                <Briefcase size={20} /> Key Responsibilities
                            </h3>
                            <p className="text-gray-400 text-sm mb-4 italic">Mapping who does what in the team.</p>
                            <div className="space-y-4">
                                {members.slice(0, 3).map(m => (
                                    <div key={m.id} className="text-xs">
                                        <div className="text-gray-400 uppercase font-bold tracking-wider mb-1">{m.name}</div>
                                        <div className="p-2 bg-white/5 rounded-lg border border-white/10 truncate">
                                            {m.responsibilities.length > 0 ? m.responsibilities[0] : 'None defined'}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                     </section>
                </div>
            </div>
        </div>
    );
}
