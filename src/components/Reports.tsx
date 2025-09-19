import React, { useEffect, useMemo, useState } from "react";
import { Download } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Input } from "./ui/input";
import { Badge } from "./ui/badge";
import { getLogs } from "../utils/storage";
import { KPI_LIBRARY, KPI_PACKS, type KPI, type Aggregation } from "../types/reports";
import { LOG_CATEGORIES, OUTCOME_TYPES, type LogEntry } from "../types/logs";
import { getSettings } from "../utils/settings";

type RAG = "green" | "amber" | "red";

function ragColor(progress: number): RAG {
  if (progress >= 1) return "green";
  if (progress >= 0.7) return "amber";
  return "red";
}

function formatNumber(n: number) {
  return n.toLocaleString();
}

function download(filename: string, content: string, mime = "text/plain") {
  const blob = new Blob([content], { type: mime + ";charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function Reports() {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [category, setCategory] = useState<string>("all");
  const [outcomeType, setOutcomeType] = useState<string>("all");
  const [facultyText, setFacultyText] = useState("");
  const [studentText, setStudentText] = useState("");
  const [orgText, setOrgText] = useState("");
  const [activePack, setActivePack] = useState<(typeof KPI_PACKS)[number] | "All">("All");
  const [selectedKPI, setSelectedKPI] = useState<KPI | null>(null);
  const [targetMultiplier, setTargetMultiplier] = useState<number>(100); // What-if (% of target)

  useEffect(() => {
    setLogs(getLogs());
  }, []);

  const filteredLogs = useMemo(() => {
    return logs.filter((log) => {
      if (category !== "all" && log.category !== category) return false;
      if (dateFrom) {
        if (!log.date || new Date(log.date) < new Date(dateFrom)) return false;
      }
      if (dateTo) {
        if (!log.date || new Date(log.date) > new Date(dateTo)) return false;
      }
      const fac = (log.relationships?.facultyRefs || []).join(" ").toLowerCase();
      const stu = (log.relationships?.studentRefs || []).join(" ").toLowerCase();
      const org = (log.relationships?.organizationRefs || []).join(" ").toLowerCase();
      if (facultyText && !fac.includes(facultyText.toLowerCase())) return false;
      if (studentText && !stu.includes(studentText.toLowerCase())) return false;
      if (orgText && !org.includes(orgText.toLowerCase())) return false;
      if (outcomeType !== "all") {
        const ok = (log.outcomes || []).some((o) => o.type === outcomeType);
        if (!ok) return false;
      }
      return true;
    });
  }, [logs, dateFrom, dateTo, category, outcomeType, facultyText, studentText, orgText]);

  function matchesQuery(log: LogEntry, k: KPI): boolean {
    const q = k.query;
    if (q.category && q.category !== "*" && log.category !== q.category) return false;
    if (q.payloadField) {
      const v = (log as any).payload?.[q.payloadField];
      if (q.payloadIn && !q.payloadIn.includes(String(v))) return false;
      if (!q.payloadIn && (v === undefined || v === "")) return false;
    }
    if (q.outcomeType) {
      const has = (log.outcomes || []).some((o) => o.type === q.outcomeType);
      if (!has) return false;
    }
    if (q.relationshipKey && q.relationshipIncludes) {
      const arr = (log.relationships?.[q.relationshipKey] as string[] | undefined) || [];
      const hit = arr.some((s) => s.toLowerCase().includes(q.relationshipIncludes!.toLowerCase()));
      if (!hit) return false;
    }
    return true;
  }

  function aggregate(k: KPI, dataset: LogEntry[]): number {
    const subset = dataset.filter((l) => matchesQuery(l, k));
    switch (k.aggregation as Aggregation) {
      case "count":
        return subset.length;
      case "sum": {
        // sum outcome value (matching outcomeType) or known payload numeric fields
        let total = 0;
        for (const l of subset) {
          if (k.query.outcomeType) {
            for (const o of l.outcomes || []) {
              if (o.type === k.query.outcomeType && typeof o.value === "number") total += o.value as number;
            }
          } else {
            const num = Number((l as any).payload?.[k.query.payloadField || "revenueGenerated"] || 0);
            total += isNaN(num) ? 0 : num;
          }
        }
        return total;
      }
      case "percent": {
        const numerator = subset.length;
        // Derive denominator from settings (program-level not wired yet to filters)
        const s = getSettings();
        let denominator = 0;
        if (k.denominatorSettingKey === "intake") {
          denominator = s.defaultIntake || 0;
        } else if (k.denominatorSettingKey === "studentsEligible") {
          denominator = s.defaultStudentsEligible || 0;
        } else {
          denominator = s.defaultStudentsEligible || s.defaultIntake || 100;
        }
        return denominator ? (numerator / denominator) * 100 : 0;
      }
      case "frequency": {
        // smallest max gap in days between successive events; lower is better
        const dates = subset
          .map((l) => l.date)
          .filter(Boolean)
          .map((d) => new Date(d as string).getTime())
          .sort((a, b) => a - b);
        if (dates.length < 2) return Infinity;
        let maxGapDays = 0;
        for (let i = 1; i < dates.length; i++) {
          const gap = (dates[i] - dates[i - 1]) / (1000 * 3600 * 24);
          if (gap > maxGapDays) maxGapDays = gap;
        }
        return maxGapDays;
      }
      default:
        return 0;
    }
  }

  function computeKPI(k: KPI, dataset: LogEntry[]) {
    const actual = aggregate(k, dataset);
    const targetBase = k.target.value;
    const target = Math.max(0, Math.round((targetBase * targetMultiplier) / 100));
    let progress = 0;
    if (k.aggregation === "percent") {
      progress = target ? (actual as number) / target : 0;
    } else if (k.aggregation === "frequency") {
      // for frequency, actual is max gap; target is max allowed days. Lower or equal is green.
      progress = actual ? (target / (actual as number)) : 0;
    } else {
      progress = target ? (actual as number) / target : 0;
    }
    const rag = ragColor(progress);
    const gap = (k.aggregation === "frequency") ? Math.max(0, (actual as number) - target) : Math.max(0, target - (actual as number));
    return { actual, target, gap, rag, progress };
  }

  const packs = useMemo(() => {
    const byPack: Record<string, KPI[]> = {};
    for (const p of ["All", ...KPI_PACKS]) byPack[p] = [] as KPI[];
    for (const k of KPI_LIBRARY) byPack[k.pack].push(k);
    return byPack;
  }, []);

  const visibleKPIs = useMemo(() => {
    let base = KPI_LIBRARY;
    if (activePack !== "All") base = base.filter((k) => k.pack === activePack);
    return base;
  }, [activePack]);

  const kpiRows = useMemo(() => {
    return visibleKPIs.map((k) => ({ k, r: computeKPI(k, filteredLogs) }));
  }, [visibleKPIs, filteredLogs, targetMultiplier]);

  const overallScore = useMemo(() => {
    if (kpiRows.length === 0) return 0;
    const avg = kpiRows.reduce((s, x) => s + Math.min(1, x.r.progress), 0) / kpiRows.length;
    return Math.round(avg * 100);
  }, [kpiRows]);

  const exportKPIs = () => {
    const rows = kpiRows.map(({ k, r }) => ({
      pack: k.pack,
      name: k.name,
      aggregation: k.aggregation,
      actual: r.actual,
      target: r.target,
      gap: r.gap,
      progress: Math.round(r.progress * 100) + "%",
      rag: r.rag,
    }));
    download(`kpis-${Date.now()}.json`, JSON.stringify(rows, null, 2), "application/json");
  };

  const exportKPIEntries = (k: KPI) => {
    const entries = filteredLogs.filter((l) => matchesQuery(l, k));
    download(`kpi-entries-${k.id}-${Date.now()}.json`, JSON.stringify(entries, null, 2), "application/json");
  };

  return (
    <div className="p-6 space-y-6 max-w-screen-xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl mb-1">Reports & Analytics</h1>
          <p className="text-muted-foreground">Summary Dashboard, Packs, Drill-down, Compliance & Planning</p>
        </div>
        <Button className="gap-2" onClick={exportKPIs}>
          <Download className="h-4 w-4" /> Export KPI JSON
        </Button>
      </div>

      {/* Filters (Sticky) */}
      <Card className="sticky top-16 z-20 bg-background/90 backdrop-blur supports-[backdrop-filter]:backdrop-blur rounded-lg shadow-sm">
        <CardContent className="pt-4 grid grid-cols-1 md:grid-cols-4 lg:grid-cols-6 gap-3">
          <div>
            <label className="text-xs text-muted-foreground">From</label>
            <Input type="date" value={dateFrom} onChange={(e)=> setDateFrom(e.target.value)} />
          </div>
          <div>
            <label className="text-xs text-muted-foreground">To</label>
            <Input type="date" value={dateTo} onChange={(e)=> setDateTo(e.target.value)} />
          </div>
          <div>
            <label className="text-xs text-muted-foreground">Category</label>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger><SelectValue placeholder="All" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                {LOG_CATEGORIES.map((c)=> <SelectItem key={c} value={c}>{c}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="text-xs text-muted-foreground">Outcome Type</label>
            <Select value={outcomeType} onValueChange={setOutcomeType}>
              <SelectTrigger><SelectValue placeholder="All" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                {OUTCOME_TYPES.map((o)=> <SelectItem key={o} value={o}>{o}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="text-xs text-muted-foreground">Faculty</label>
            <Input value={facultyText} onChange={(e)=> setFacultyText(e.target.value)} placeholder="Search" />
          </div>
          <div>
            <label className="text-xs text-muted-foreground">Student</label>
            <Input value={studentText} onChange={(e)=> setStudentText(e.target.value)} placeholder="Search" />
          </div>
          <div className="md:col-span-2">
            <label className="text-xs text-muted-foreground">Organization</label>
            <Input value={orgText} onChange={(e)=> setOrgText(e.target.value)} placeholder="Search" />
          </div>
          <div>
            <label className="text-xs text-muted-foreground">Active Pack</label>
            <Select value={activePack} onValueChange={(v)=> setActivePack(v as any)}>
              <SelectTrigger><SelectValue placeholder="All" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All</SelectItem>
                {KPI_PACKS.map((p)=> <SelectItem key={p} value={p}>{p}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="text-xs text-muted-foreground">Target What-if (%)</label>
            <Input type="number" min={10} max={300} value={targetMultiplier} onChange={(e)=> setTargetMultiplier(Number(e.target.value||100))} />
          </div>
          <div className="flex items-end">
            <Badge className="bg-teal-600 text-white">Overall Score: {overallScore}%</Badge>
          </div>
        </CardContent>
      </Card>

      {/* Presets */}
      <Card>
        <CardContent className="pt-6 space-y-3">
          <div className="flex items-center gap-3">
            <Input placeholder="Preset name (e.g., AY 2024-25 · CSE · Dept Activities)" value={(window as any).presetName||''} onChange={(e)=> ((window as any).presetName = e.target.value, ({}))} />
            <Button variant="outline" onClick={()=>{
              const presetsRaw = localStorage.getItem('report-presets');
              const presets = presetsRaw? JSON.parse(presetsRaw): [];
              const data = { name: (window as any).presetName||`Preset ${presets.length+1}`, dateFrom, dateTo, category, outcomeType, facultyText, studentText, orgText, activePack, targetMultiplier };
              presets.push(data);
              localStorage.setItem('report-presets', JSON.stringify(presets));
            }}>Save Preset</Button>
            <Button variant="ghost" onClick={()=>{ localStorage.removeItem('report-presets'); }}>Clear All Presets</Button>
          </div>
          <div className="flex flex-wrap gap-2">
            {(() => {
              try { const presets = JSON.parse(localStorage.getItem('report-presets')||'[]');
                return presets.map((p: any, i: number) => (
                  <Button key={i} variant="secondary" size="sm" onClick={()=>{ setDateFrom(p.dateFrom||''); setDateTo(p.dateTo||''); setCategory(p.category||'all'); setOutcomeType(p.outcomeType||'all'); setFacultyText(p.facultyText||''); setStudentText(p.studentText||''); setOrgText(p.orgText||''); setActivePack(p.activePack||'All'); setTargetMultiplier(p.targetMultiplier||100); }}>
                    {p.name}
                  </Button>
                ));
              } catch { return null; }
            })()}
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="summary" className="space-y-4">
        <TabsList className="flex gap-1 rounded-lg bg-muted/50 p-1 shadow-sm">
          <TabsTrigger value="summary" className="px-4">Summary</TabsTrigger>
          <TabsTrigger value="packs" className="px-4">Packs</TabsTrigger>
          <TabsTrigger value="drilldown" className="px-4">KPI Drill-down</TabsTrigger>
          <TabsTrigger value="compliance" className="px-4">Compliance</TabsTrigger>
          <TabsTrigger value="planning" className="px-4">Target Planning</TabsTrigger>
        </TabsList>

        {/* Summary Dashboard (RAG) */}
        <TabsContent value="summary" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {kpiRows.map(({ k, r }) => (
              <Card key={k.id} className="border">
                <CardHeader>
                  <CardTitle className="text-base flex items-center justify-between">
                    <span>{k.name}</span>
                    <Badge className={r.rag === 'green' ? 'bg-green-600' : r.rag === 'amber' ? 'bg-yellow-600' : 'bg-red-600'}>{Math.round(r.progress*100)}%</Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="flex gap-4 text-sm">
                    <div>Actual: <b>{k.aggregation === 'sum' ? formatNumber(r.actual as number) : r.actual as number}</b></div>
                    <div>Target: <b>{k.aggregation === 'sum' ? formatNumber(r.target as number) : r.target as number}</b></div>
                    <div>Gap: <b>{k.aggregation === 'frequency' ? Math.max(0, r.gap as number) + ' days' : r.gap as number}</b></div>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2">
                    <div className={`h-2 rounded-full ${r.rag==='green'?'bg-green-600':r.rag==='amber'?'bg-yellow-600':'bg-red-600'}`} style={{width: `${Math.min(100, Math.round(r.progress*100))}%`}} />
                  </div>
                  <div className="text-xs text-muted-foreground">Pack: {k.pack} · Agg: {k.aggregation}</div>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" onClick={()=> setSelectedKPI(k)}>View KPI</Button>
                    <Button size="sm" variant="ghost" onClick={()=> exportKPIEntries(k)}>Export Entries</Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Category Pack Reports */}
        <TabsContent value="packs" className="space-y-4">
          <div className="border-t border-border/50 pt-4" />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {KPI_PACKS.map((pack, idx) => (
              <Card key={pack} className={`h-full ${idx >= 2 ? 'lg:border-t border-border/50 lg:pt-4' : ''}`}>
                <CardHeader><CardTitle>{pack}</CardTitle></CardHeader>
                <CardContent className="space-y-3">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>KPI</TableHead>
                        <TableHead>Actual</TableHead>
                        <TableHead>Target</TableHead>
                        <TableHead>RAG</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {KPI_LIBRARY.filter(k=>k.pack===pack).map(k=>{ const r = computeKPI(k, filteredLogs); return (
                        <TableRow key={k.id} className="cursor-pointer" onClick={()=> setSelectedKPI(k)}>
                          <TableCell>{k.name}</TableCell>
                          <TableCell>{k.aggregation==='sum'?formatNumber(r.actual as number):r.actual as number}</TableCell>
                          <TableCell>{k.aggregation==='sum'?formatNumber(r.target as number):r.target as number}</TableCell>
                          <TableCell>
                            <Badge className={r.rag === 'green' ? 'bg-green-600' : r.rag === 'amber' ? 'bg-yellow-600' : 'bg-red-600'}>
                              {Math.round(r.progress*100)}%
                            </Badge>
                          </TableCell>
                        </TableRow>
                      )})}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* KPI Drill-down */}
        <TabsContent value="drilldown">
          <Card>
            <CardHeader><CardTitle>KPI Drill-down</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="text-xs text-muted-foreground">Select KPI</label>
                  <Select value={selectedKPI?.id || ''} onValueChange={(id)=> setSelectedKPI(KPI_LIBRARY.find(k=>k.id===id) || null)}>
                    <SelectTrigger><SelectValue placeholder="Choose" /></SelectTrigger>
                    <SelectContent>
                      {KPI_LIBRARY.map(k=> <SelectItem key={k.id} value={k.id}>{k.pack} · {k.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-end">
                  <Badge className="bg-teal-600 text-white">Entries: {selectedKPI ? filteredLogs.filter(l=> matchesQuery(l, selectedKPI)).length : 0}</Badge>
                </div>
              </div>

              {selectedKPI && (()=>{ const r = computeKPI(selectedKPI, filteredLogs); return (
                <div className="space-y-3">
                  <div className="text-sm">Actual: <b>{selectedKPI.aggregation==='sum'?formatNumber(r.actual as number):r.actual as number}</b> · Target: <b>{selectedKPI.aggregation==='sum'?formatNumber(r.target as number):r.target as number}</b> · Gap: <b>{selectedKPI.aggregation==='frequency'? Math.max(0, r.gap as number) + ' days' : r.gap as number}</b></div>
                  <div className="w-full bg-muted rounded-full h-2"><div className={`h-2 rounded-full ${r.rag==='green'?'bg-green-600':r.rag==='amber'?'bg-yellow-600':'bg-red-600'}`} style={{width: `${Math.min(100, Math.round(r.progress*100))}%`}} /></div>
                  <div className="text-xs text-muted-foreground">Aggregation: {selectedKPI.aggregation} · Pack: {selectedKPI.pack}</div>

                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Title</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Category</TableHead>
                        <TableHead>Outcomes</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredLogs.filter(l=> matchesQuery(l, selectedKPI)).slice(0,100).map((l)=> (
                        <TableRow key={l.id}>
                          <TableCell>{l.title || (l as any).payload?.eventTitle || '-'}</TableCell>
                          <TableCell>{l.date || '-'}</TableCell>
                          <TableCell>{l.category}</TableCell>
                          <TableCell>{(l.outcomes||[]).map(o=>o.type).join(', ')}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )})()}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Compliance Snapshot */}
        <TabsContent value="compliance">
          <Card>
            <CardHeader><CardTitle>Compliance Snapshot</CardTitle></CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>KPI</TableHead>
                    <TableHead>Allowed Gap (days)</TableHead>
                    <TableHead>Max Gap Observed</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {KPI_LIBRARY.filter(k=>k.aggregation==='frequency').map(k=>{ const r = computeKPI(k, filteredLogs); const ok = (r.actual as number) <= r.target; return (
                    <TableRow key={k.id}>
                      <TableCell>{k.name}</TableCell>
                      <TableCell>{k.target}</TableCell>
                      <TableCell>{r.actual === Infinity ? 'N/A' : Math.round(r.actual as number)}</TableCell>
                      <TableCell>
                        <Badge className={ok?'bg-green-600':'bg-red-600'}>{ok?'On Track':'Overdue'}</Badge>
                      </TableCell>
                    </TableRow>
                  )})}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Target Planning What-if */}
        <TabsContent value="planning">
          <Card>
            <CardHeader><CardTitle>Target Planning – What-if</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <div className="text-sm text-muted-foreground">Adjust "Target What-if (%)" in Filters. The tiles and packs recalc using the new targets. Use this to estimate required counts to meet revised goals.</div>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>KPI</TableHead>
                    <TableHead>Actual</TableHead>
                    <TableHead>Target (what-if)</TableHead>
                    <TableHead>Remaining</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {kpiRows.map(({k, r}) => (
                    <TableRow key={k.id}>
                      <TableCell>{k.name}</TableCell>
                      <TableCell>{k.aggregation==='sum'?formatNumber(r.actual as number):r.actual as number}</TableCell>
                      <TableCell>{k.aggregation==='sum'?formatNumber(r.target as number):r.target as number}</TableCell>
                      <TableCell>{k.aggregation==='frequency' ? (r.gap>0? Math.round(r.gap as number)+' days':'0') : Math.max(0, (r.target as number) - (r.actual as number))}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}