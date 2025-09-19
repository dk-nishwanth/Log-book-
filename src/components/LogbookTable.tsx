 import React, { useEffect, useMemo, useState } from "react";
import { Plus, MoreHorizontal, Trash2, Edit, User } from "lucide-react";
import { Button } from "./ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { getLogs, removeLog, updateLog } from "../utils/storage";
import type { LogEntry, OutcomeType } from "../types/logs";
import { OUTCOME_TYPES } from "../types/logs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "./ui/dialog";
import { Input } from "./ui/input";
import { toast } from "sonner";

export function LogbookTable({ onAddNew, onEdit }: { onAddNew?: () => void; onEdit?: (log: LogEntry) => void }) {
  const [currentTab, setCurrentTab] = useState("entries");
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [selected, setSelected] = useState<LogEntry | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [outcomeFilter, setOutcomeFilter] = useState<OutcomeType | "all">("all");
  const [facultyFilter, setFacultyFilter] = useState("");
  const [studentFilter, setStudentFilter] = useState("");
  const [orgFilter, setOrgFilter] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [modeFilter, setModeFilter] = useState<string>("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  useEffect(() => {
    setLogs(getLogs());
  }, []);

  const download = (filename: string, content: string, mime = 'text/plain') => {
    const blob = new Blob([content], { type: mime + ';charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const exportJSON = (data: LogEntry[]) => {
    download(`logs-${Date.now()}.json`, JSON.stringify(data, null, 2), 'application/json');
  };

  const exportCSV = (data: LogEntry[]) => {
    const headers = [
      'id','category','title','date','outcomes','facultyRefs','studentRefs','organizationRefs','eventRefs','payload'
    ];
    const rows = data.map((log) => {
     const outcomes = (log.outcomes||[]).map(o=>o.type + (o.value?`:${o.value}`:'' )).join('|');
     const rel = log.relationships || {};
     const payload = JSON.stringify((log as any).payload || {});
     const vals = [
        log.id,
        log.category,
        (log.title||'').replaceAll('"','""'),
        log.date || '',
        outcomes.replaceAll('"','""'),
        (rel.facultyRefs||[]).join(';').replaceAll('"','""'),
        (rel.studentRefs||[]).join(';').replaceAll('"','""'),
        (rel.organizationRefs||[]).join(';').replaceAll('"','""'),
        (rel.eventRefs||[]).join(';').replaceAll('"','""'),
        payload.replaceAll('"','""'),
     ];
     return vals.map(v=>`"${String(v)}"`).join(',');
    });
    const csv = [headers.join(','), ...rows].join('\n');
    download(`logs-${Date.now()}.csv`, csv, 'text/csv');
  };

  const filteredLogs = useMemo(() => {
    return logs.filter((log) => {
      // Outcome type filter
      if (outcomeFilter !== "all") {
        const hasOutcome = (log.outcomes || []).some((o) => o.type === outcomeFilter);
        if (!hasOutcome) return false;
      }
      // Category filter
      if (categoryFilter !== "all" && log.category !== categoryFilter) return false;

      // Date range
      if (dateFrom) {
        try {
          if (!log.date || new Date(log.date) < new Date(dateFrom)) return false;
        } catch {}
      }
      if (dateTo) {
        try {
          if (!log.date || new Date(log.date) > new Date(dateTo)) return false;
        } catch {}
      }

      const facultyStr = (log.relationships?.facultyRefs || []).join(" ").toLowerCase();
      const studentStr = (log.relationships?.studentRefs || []).join(" ").toLowerCase();
      const orgStr = (log.relationships?.organizationRefs || []).join(" ").toLowerCase();
      if (facultyFilter && !facultyStr.includes(facultyFilter.toLowerCase())) return false;
      if (studentFilter && !studentStr.includes(studentFilter.toLowerCase())) return false;
      if (orgFilter && !orgStr.includes(orgFilter.toLowerCase())) return false;

      // Mode and Status reside in payload for many categories
      const p = (log as any).payload || {};
      if (modeFilter && String(p.mode || "").toLowerCase().indexOf(modeFilter.toLowerCase()) === -1) return false;
      if (statusFilter !== "all") {
        const st = String(p.status || "");
        if (st !== statusFilter) return false;
      }
      return true;
    });
  }, [logs, outcomeFilter, facultyFilter, studentFilter, orgFilter, 
        dateFrom, dateTo, categoryFilter, modeFilter, statusFilter]);

  const getRoleColor = (category: string) => {
    const colors: Record<string, string> = {
      "Departmental Activities": "text-teal-700 dark:text-teal-300",
      "Alumni": "text-amber-700 dark:text-amber-300",
      "Faculty Centric": "text-blue-700 dark:text-blue-300",
      "Placement": "text-green-700 dark:text-green-300",
      "Research & Development": "text-purple-700 dark:text-purple-300",
      "Industry Interaction": "text-pink-700 dark:text-pink-300",
      "Student Centric": "text-orange-700 dark:text-orange-300",
      "Admission": "text-gray-700 dark:text-gray-300",
      "Higher Studies": "text-indigo-700 dark:text-indigo-300",
    };
    return colors[category] || "text-gray-700 dark:text-gray-300";
  };

  const handleAction = (action: string, log: LogEntry) => {
    if (action === "delete") {
      removeLog(log.id);
      setLogs((prev) => prev.filter((l) => l.id !== log.id));
      toast.success("Log deleted");
    } else if (action === "edit") {
      // route to full edit form if provided
      if (onEdit) {
        onEdit(log);
      } else {
        // fallback to inline title edit
        setSelected(log);
        setEditTitle(log.title || "");
      }
    }
  };

  const saveEdit = () => {
    if (!selected) return;
    const updated: LogEntry = { ...selected, title: editTitle, updatedAt: new Date().toISOString() };
    updateLog(updated);
    setLogs((prev) => prev.map((l) => (l.id === updated.id ? updated : l)));
    setSelected(null);
    toast.success("Log updated");
  };

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  const formatDate = (iso?: string) => {
    if (!iso) return "-";
    try {
      const d = new Date(iso);
      return d.toLocaleDateString();
    } catch {
      return iso;
    }
  };

  // Derive display details per log
  const getDisplay = (log: LogEntry) => {
    const title = log.title || (log.payload as any)?.eventTitle || (log.payload as any)?.projectTitle || "-";
    const venue = (log as any).venue || (log.payload as any)?.venue || "";
    const duration = (log as any).duration || (log.payload as any)?.duration || "";
    // Staff info optional from relationships or payload
    const staff = (log.payload as any)?.facultyName || (log.relationships?.facultyRefs?.[0]) || "-";
    const email = ""; // not tracked yet
    const students = (log.payload as any)?.studentsBenefitted || (log.payload as any)?.participants || (log as any).students || "-";
    const status = "Saved";
    return { title, venue, duration, staff, email, students, status };
  };

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-gray-900 dark:text-white mb-2">
          View Logs
        </h1>
      </div>

      <Tabs value={currentTab} onValueChange={setCurrentTab} className="w-full">
        <div className="flex items-center justify-between mb-6">
          <TabsList className="grid w-auto grid-cols-2">
            <TabsTrigger value="entries">Log Entries</TabsTrigger>
            <TabsTrigger value="staff">Staff Members</TabsTrigger>
          </TabsList>
          <Button className="bg-teal-600 hover:bg-teal-700 text-white gap-2" onClick={() => onAddNew?.()}>
            <Plus className="h-4 w-4" />
            Add New Entry
          </Button>
        </div>

        <TabsContent value="entries" className="space-y-4">
          <div className="text-sm text-gray-600 dark:text-gray-400 mb-4">
            All Educational Activities And Log Entries Are Displayed Here
          </div>

          {/* Filters */}
          <div className="grid grid-cols-1 md:grid-cols-6 gap-3 mb-2">
            <div>
              <label className="text-xs text-gray-500 dark:text-gray-400">Outcome</label>
              <Select value={outcomeFilter} onValueChange={(v) => setOutcomeFilter(v as any)}>
                <SelectTrigger className="h-9">
                  <SelectValue placeholder="All outcomes" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  {OUTCOME_TYPES.map((t) => (
                    <SelectItem key={t} value={t}>{t}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-xs text-gray-500 dark:text-gray-400">Category</label>
              <Select value={categoryFilter} onValueChange={(v) => setCategoryFilter(v)}>
                <SelectTrigger className="h-9"><SelectValue placeholder="All categories" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="Departmental Activities">Departmental Activities</SelectItem>
                  <SelectItem value="Alumni">Alumni</SelectItem>
                  <SelectItem value="Faculty Centric">Faculty Centric</SelectItem>
                  <SelectItem value="Placement">Placement</SelectItem>
                  <SelectItem value="Research & Development">Research & Development</SelectItem>
                  <SelectItem value="Industry Interaction">Industry Interaction</SelectItem>
                  <SelectItem value="Student Centric">Student Centric</SelectItem>
                  <SelectItem value="Admission">Admission</SelectItem>
                  <SelectItem value="Higher Studies">Higher Studies</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-xs text-gray-500 dark:text-gray-400">Faculty</label>
              <Input value={facultyFilter} onChange={(e) => setFacultyFilter(e.target.value)} placeholder="Search faculty links" />
            </div>
            <div>
              <label className="text-xs text-gray-500 dark:text-gray-400">Student</label>
              <Input value={studentFilter} onChange={(e) => setStudentFilter(e.target.value)} placeholder="Search student links" />
            </div>
            <div>
              <label className="text-xs text-gray-500 dark:text-gray-400">Organization</label>
              <Input value={orgFilter} onChange={(e) => setOrgFilter(e.target.value)} placeholder="Search organizations" />
            </div>
            <div>
              <label className="text-xs text-gray-500 dark:text-gray-400">Mode</label>
              <Input value={modeFilter} onChange={(e)=> setModeFilter(e.target.value)} placeholder="Online/Offline/Hybrid" />
            </div>
            <div className="grid grid-cols-2 gap-2 md:col-span-2">
              <div>
                <label className="text-xs text-gray-500 dark:text-gray-400">From</label>
                <Input type="date" value={dateFrom} onChange={(e)=> setDateFrom(e.target.value)} />
              </div>
              <div>
                <label className="text-xs text-gray-500 dark:text-gray-400">To</label>
                <Input type="date" value={dateTo} onChange={(e)=> setDateTo(e.target.value)} />
              </div>
            </div>
            <div>
              <label className="text-xs text-gray-500 dark:text-gray-400">Status</label>
              <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v)}>
                <SelectTrigger className="h-9"><SelectValue placeholder="All" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="Submitted">Submitted</SelectItem>
                  <SelectItem value="Review">Review</SelectItem>
                  <SelectItem value="Sanctioned">Sanctioned</SelectItem>
                  <SelectItem value="Completed">Completed</SelectItem>
                  <SelectItem value="Active">Active</SelectItem>
                  <SelectItem value="Inactive">Inactive</SelectItem>
                  <SelectItem value="Renewed">Renewed</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Export */}
          <div className="flex items-center gap-2 mb-2">
            <Button variant="outline" size="sm" onClick={() => exportJSON(filteredLogs)}>Export JSON (filtered)</Button>
            <Button variant="outline" size="sm" onClick={() => exportCSV(filteredLogs)}>Export CSV (filtered)</Button>
            <Button variant="ghost" size="sm" onClick={() => exportJSON(logs)}>All JSON</Button>
            <Button variant="ghost" size="sm" onClick={() => exportCSV(logs)}>All CSV</Button>
          </div>

          <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-teal-600 hover:bg-teal-600">
                  <TableHead className="text-white font-medium">Title</TableHead>
                  <TableHead className="text-white font-medium">Staff Member</TableHead>
                  <TableHead className="text-white font-medium">Date</TableHead>
                  <TableHead className="text-white font-medium">Students</TableHead>
                  <TableHead className="text-white font-medium">Category</TableHead>
                  <TableHead className="text-white font-medium">Status</TableHead>
                  <TableHead className="text-white font-medium text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredLogs.map((log) => {
                  const d = getDisplay(log);
                  return (
                  <TableRow key={log.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                    <TableCell>
                      <div>
                        <div className="font-medium text-gray-900 dark:text-white">
                          {d.title}
                        </div>
                        <div className="text-sm text-gray-500 dark:text-gray-400">
                          {d.venue} {d.venue && d.duration ? '•' : ''} {d.duration}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-gray-300 dark:bg-gray-600 rounded-full flex items-center justify-center">
                          <span className="text-xs font-medium text-gray-600 dark:text-gray-300">
                            {getInitials(d.staff)}
                          </span>
                        </div>
                        <div>
                          <div className="font-medium text-gray-900 dark:text-white">
                            {d.staff}
                          </div>
                          <div className="text-sm text-gray-500 dark:text-gray-400">
                            {d.email}
                          </div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-gray-900 dark:text-white">
                      {formatDate(log.date)}
                    </TableCell>
                    <TableCell className="text-gray-900 dark:text-white">
                      {d.students}
                    </TableCell>
                    <TableCell>
                      <span className={`font-medium ${getRoleColor(log.category)}`}>
                        {log.category}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        d.status === 'Completed'
                          ? 'bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-300'
                          : 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/20 dark:text-yellow-300'
                      }`}>
                        {d.status}
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Select defaultValue="actions" onValueChange={(v) => { if (v !== 'actions') handleAction(v, log); }}>
                          <SelectTrigger className="w-auto h-8 px-2 border-0 bg-transparent">
                            <MoreHorizontal className="h-4 w-4" />
                          </SelectTrigger>
                          <SelectContent align="end">
                            <SelectItem value="actions" disabled>Actions</SelectItem>
                            <SelectItem value="edit">
                              <div className="flex items-center gap-2">
                                <Edit className="h-4 w-4" />
                                Edit Entry
                              </div>
                            </SelectItem>
                            <SelectItem value="duplicate">
                              <div className="flex items-center gap-2">
                                <Plus className="h-4 w-4" />
                                Duplicate
                              </div>
                            </SelectItem>
                            <SelectItem value="delete" className="text-red-600">
                              <div className="flex items-center gap-2">
                                <Trash2 className="h-4 w-4" />
                                Delete
                              </div>
                            </SelectItem>
                          </SelectContent>
                        </Select>
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button variant="outline" size="sm">View</Button>
                          </DialogTrigger>
                          <DialogContent className="max-w-2xl">
                            <DialogHeader>
                              <DialogTitle>Log Details</DialogTitle>
                            </DialogHeader>
                            <div className="space-y-3 text-sm">
                              <div><span className="font-medium">Category:</span> {log.category}</div>
                              <div><span className="font-medium">Title:</span> {log.title || d.title}</div>
                              <div><span className="font-medium">Date:</span> {formatDate(log.date)}</div>
                              <div><span className="font-medium">Outcomes:</span> {(log.outcomes||[]).map(o=>o.type).join(", ") || '-'}</div>
                              <div><span className="font-medium">Relationships:</span> Faculty [{(log.relationships?.facultyRefs||[]).join(", ")}] • Students [{(log.relationships?.studentRefs||[]).join(", ")}] • Orgs [{(log.relationships?.organizationRefs||[]).join(", ")}]</div>
                              <div className="mt-2">
                                <div className="font-medium mb-1">Edit Title</div>
                                <Input value={selected?.id===log.id?editTitle:(log.title||"")} onChange={(e)=>{ if(selected?.id===log.id){ setEditTitle(e.target.value);} }} onFocus={()=>{ setSelected(log); setEditTitle(log.title||""); }} />
                                <div className="mt-2 flex gap-2">
                                  <Button size="sm" onClick={saveEdit}>Save</Button>
                                  <Button size="sm" variant="destructive" onClick={()=>handleAction('delete', log)}>Delete</Button>
                                </div>
                              </div>
                              <div className="mt-3">
                                <div className="font-medium mb-1">Raw Payload</div>
                                <pre className="bg-gray-100 dark:bg-gray-800 p-3 rounded overflow-auto text-xs">
{JSON.stringify(log.payload, null, 2)}
                                </pre>
                              </div>
                            </div>
                          </DialogContent>
                        </Dialog>
                      </div>
                    </TableCell>
                  </TableRow>
                );})}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        <TabsContent value="staff" className="space-y-4">
          <div className="text-sm text-gray-600 dark:text-gray-400 mb-4">
            All Staff Members Of Your Institution Are Displayed Here
          </div>

          <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-teal-600 hover:bg-teal-600">
                  <TableHead className="text-white font-medium">Photo</TableHead>
                  <TableHead className="text-white font-medium">Staff Name</TableHead>
                  <TableHead className="text-white font-medium">Email</TableHead>
                  <TableHead className="text-white font-medium">Department</TableHead>
                  <TableHead className="text-white font-medium">Role</TableHead>
                  <TableHead className="text-white font-medium text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {[
                  { name: "Dr. Sarah Johnson", email: "sarah.johnson@university.edu", dept: "Mathematics", role: "Professor" },
                  { name: "Prof. Michael Chen", email: "michael.chen@university.edu", dept: "Physics", role: "Department Head" },
                  { name: "Dr. Emily Davis", email: "emily.davis@university.edu", dept: "Science", role: "Senior Lecturer" },
                  { name: "Prof. David Wilson", email: "david.wilson@university.edu", dept: "Chemistry", role: "Professor" }
                ].map((staff, index) => (
                  <TableRow key={index} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                    <TableCell>
                      <div className="w-10 h-10 bg-gray-300 dark:bg-gray-600 rounded-full flex items-center justify-center">
                        <User className="h-5 w-5 text-gray-600 dark:text-gray-300" />
                      </div>
                    </TableCell>
                    <TableCell className="font-medium text-gray-900 dark:text-white">
                      {staff.name}
                    </TableCell>
                    <TableCell className="text-gray-600 dark:text-gray-400">
                      {staff.email}
                    </TableCell>
                    <TableCell className="text-gray-900 dark:text-white">
                      {staff.dept}
                    </TableCell>
                    <TableCell className="text-teal-700 dark:text-teal-300 font-medium">
                      {staff.role}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Select defaultValue="edit">
                          <SelectTrigger className="w-auto h-8 px-2 border-0 bg-transparent">
                            <MoreHorizontal className="h-4 w-4" />
                          </SelectTrigger>
                          <SelectContent align="end">
                            <SelectItem value="edit">Edit Profile</SelectItem>
                            <SelectItem value="logs">View Logs</SelectItem>
                            <SelectItem value="remove" className="text-red-600">Remove</SelectItem>
                          </SelectContent>
                        </Select>
                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-red-600 hover:text-red-700">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}