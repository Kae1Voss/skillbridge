"use client";

import { useState, useMemo } from 'react';
import Image from "next/image";
import { Search, SlidersHorizontal, MapPin, ChevronDown, ChevronUp, ChevronsLeft, ChevronsRight, ChevronLeft, ChevronRight } from "lucide-react";
import { mockCandidates } from "@/lib/employer-mock-data";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"; // Assuming a Table component exists or we build it stylistically

type SortKey = 'name' | 'role' | 'progress';

export default function CandidatesPage() {
    const [searchQuery, setSearchQuery] = useState('');
    const [sortKey, setSortKey] = useState<SortKey>('progress');
    const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
    const [currentPage, setCurrentPage] = useState(1);
    const rowsPerPage = 10;

    const filteredAndSortedCandidates = useMemo(() => {
        const filtered = mockCandidates.filter(c => 
            c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            c.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
            c.skills.some(s => s.toLowerCase().includes(searchQuery.toLowerCase()))
        );

        return filtered.sort((a, b) => {
            if (a[sortKey] < b[sortKey]) return sortDirection === 'asc' ? -1 : 1;
            if (a[sortKey] > b[sortKey]) return sortDirection === 'asc' ? 1 : -1;
            return 0;
        });
    }, [searchQuery, sortKey, sortDirection]);

    const paginatedCandidates = useMemo(() => {
        const startIndex = (currentPage - 1) * rowsPerPage;
        return filteredAndSortedCandidates.slice(startIndex, startIndex + rowsPerPage);
    }, [currentPage, filteredAndSortedCandidates]);

    const totalPages = Math.ceil(filteredAndSortedCandidates.length / rowsPerPage);

    const handleSort = (key: SortKey) => {
        if (sortKey === key) {
            setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
        } else {
            setSortKey(key);
            setSortDirection('asc');
        }
    };

    return (
        <div className="space-y-6 animate-in fade-in">
            <div>
                <h1 className="text-3xl font-bold text-white">Talent Pool</h1>
                <p className="text-slate-400">Search, filter, and sort through {mockCandidates.length} candidates.</p>
            </div>

            <div className="flex items-center gap-4">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-3 w-5 h-5 text-slate-500" />
                    <Input 
                        placeholder="Search by name, role, or skill..."
                        className="pl-10 h-11 bg-slate-950 border-slate-800"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
                <Button variant="outline" className="h-11 border-slate-800 text-slate-300 hover:text-white hover:bg-slate-800">
                    <SlidersHorizontal className="w-4 h-4 mr-2" />
                    Filters
                </Button>
            </div>

            <div className="border border-slate-800 rounded-xl bg-slate-900/50">
                <Table>
                    <TableHeader>
                        <TableRow className="border-slate-800">
                            <TableHead className="cursor-pointer hover:bg-slate-800/50" onClick={() => handleSort('name')}>
                                <div className="flex items-center gap-2">
                                    Candidate
                                    {sortKey === 'name' && (sortDirection === 'asc' ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />)}
                                </div>
                            </TableHead>
                            <TableHead className="cursor-pointer hover:bg-slate-800/50" onClick={() => handleSort('role')}>
                                <div className="flex items-center gap-2">
                                    Target Role
                                    {sortKey === 'role' && (sortDirection === 'asc' ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />)}
                                </div>
                            </TableHead>
                            <TableHead>Top Skills</TableHead>
                            <TableHead className="cursor-pointer hover:bg-slate-800/50" onClick={() => handleSort('progress')}>
                                <div className="flex items-center gap-2">
                                    Readiness
                                    {sortKey === 'progress' && (sortDirection === 'asc' ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />)}
                                </div>
                            </TableHead>
                            <TableHead></TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {paginatedCandidates.map(candidate => (
                            <TableRow key={candidate.id} className="border-slate-800 hover:bg-slate-800/30">
                                <TableCell>
                                    <div className="flex items-center gap-3">
                                        <Image src={candidate.avatar} alt={candidate.name} width={40} height={40} className="rounded-full border-2 border-slate-700" />
                                        <div>
                                            <p className="font-bold text-white">{candidate.name}</p>
                                            <p className="text-xs text-slate-400 flex items-center gap-1.5"><MapPin className="w-3 h-3" /> {candidate.location}</p>
                                        </div>
                                    </div>
                                </TableCell>
                                <TableCell className="text-slate-300">{candidate.role}</TableCell>
                                <TableCell>
                                    <div className="flex flex-wrap gap-1.5">
                                        {candidate.skills.slice(0, 3).map(skill => <Badge key={skill} variant="secondary">{skill}</Badge>)}
                                    </div>
                                </TableCell>
                                <TableCell>
                                    <div className="flex items-center gap-2">
                                        <div className="w-20 h-1.5 bg-slate-700 rounded-full">
                                            <div style={{ width: `${candidate.progress}%` }} className="h-1.5 bg-blue-500 rounded-full" />
                                        </div>
                                        <span className="text-sm font-semibold text-slate-300 w-8">{candidate.progress}%</span>
                                    </div>
                                </TableCell>
                                <TableCell className="text-right">
                                    <Button variant="outline" size="sm" className="h-8 text-xs border-slate-700 hover:bg-slate-700">View</Button>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>
            
            {/* Pagination Controls */}
            <div className="flex items-center justify-between text-sm text-slate-400">
                <p>Showing {paginatedCandidates.length} of {filteredAndSortedCandidates.length} candidates</p>
                <div className="flex items-center gap-2">
                    <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => setCurrentPage(1)} disabled={currentPage === 1}><ChevronsLeft className="h-4 w-4" /></Button>
                    <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => setCurrentPage(c => Math.max(1, c - 1))} disabled={currentPage === 1}><ChevronLeft className="h-4 w-4" /></Button>
                    <span className="px-2">Page {currentPage} of {totalPages}</span>
                    <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => setCurrentPage(c => Math.min(totalPages, c + 1))} disabled={currentPage === totalPages}><ChevronRight className="h-4 w-4" /></Button>
                    <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => setCurrentPage(totalPages)} disabled={currentPage === totalPages}><ChevronsRight className="h-4 w-4" /></Button>
                </div>
            </div>
        </div>
    );
}