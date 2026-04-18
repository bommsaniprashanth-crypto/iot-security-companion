import React, { useEffect, useState } from "react";
import { 
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip, 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Legend 
} from "recharts";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Shield, Target, AlertCircle, Ban, Loader2 } from "lucide-react";

const COLORS = ["#EF4444", "#F59E0B", "#3B82F6", "#10B981"]; // Critical, Warning, Info, Safe

interface AnalyticsData {
  severityData: any[];
  trendData: any[];
  topIPs: any[];
  totalBlocked: number;
}

export default function AnalyticsPage() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await fetch("http://localhost:5000/api/security/stats");
        const json = await response.json();
        setData(json);
      } catch (err) {
        console.error("Stats fetch failed:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
    const interval = setInterval(fetchStats, 5000); // 🔄 Refresh every 5s
    return () => clearInterval(interval);
  }, []);

  if (loading || !data) return <div className="flex h-screen items-center justify-center"><Loader2 className="animate-spin" /></div>;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold font-mono tracking-tighter text-gradient-primary">
         📊 SECURITY THREAT ANALYTICS
      </h1>

      {/* 🚀 KPI GRID */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-card shadow-sm border-l-4 border-l-red-500">
           <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                 <div>
                    <p className="text-xs font-mono text-muted-foreground uppercase opacity-70">Active Blocks</p>
                    <h3 className="text-2xl font-bold font-mono">{data.totalBlocked}</h3>
                 </div>
                 <Ban className="text-red-500 opacity-20" size={32} />
              </div>
           </CardContent>
        </Card>

        <Card className="bg-card shadow-sm border-l-4 border-l-blue-500">
           <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                 <div>
                    <p className="text-xs font-mono text-muted-foreground uppercase opacity-70">Most Targeted IP</p>
                    <h3 className="text-sm font-bold font-mono">{data.topIPs[0]?.ip_address || "None"}</h3>
                 </div>
                 <Target className="text-blue-500 opacity-20" size={32} />
              </div>
           </CardContent>
        </Card>

        <Card className="bg-card shadow-sm border-l-4 border-l-green-500">
           <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                 <div>
                    <p className="text-xs font-mono text-muted-foreground uppercase opacity-70">SOC Integrity</p>
                    <h3 className="text-2xl font-bold font-mono">99.8%</h3>
                 </div>
                 <Shield className="text-green-500 opacity-20" size={32} />
              </div>
           </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
         {/* 🥧 SEVERITY PIE CHART */}
         <Card className="bg-card shadow-lg p-6">
            <CardHeader className="px-0 pt-0">
               <CardTitle className="text-xs font-mono uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                  <AlertCircle size={14} /> Threat Severity Distribution
               </CardTitle>
            </CardHeader>
            <div className="h-[300px]">
               <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                     <Pie data={data.severityData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                        {data.severityData.map((_, index) => (
                           <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                     </Pie>
                     <Tooltip />
                     <Legend />
                  </PieChart>
               </ResponsiveContainer>
            </div>
         </Card>

         {/* 📈 ATTACK TREND LINE */}
         <Card className="bg-card shadow-lg p-6">
            <CardHeader className="px-0 pt-0">
               <CardTitle className="text-xs font-mono uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                  <Activity size={14} /> 24H Attack Trends
               </CardTitle>
            </CardHeader>
            <div className="h-[300px]">
               <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={data.trendData}>
                     <CartesianGrid strokeDasharray="3 3" stroke="#2D3748" />
                     <XAxis dataKey="time" stroke="#718096" fontSize={10} />
                     <YAxis stroke="#718096" fontSize={10} />
                     <Tooltip contentStyle={{ backgroundColor: "#1A202C", border: "none", borderRadius: "8px" }} />
                     <Line type="monotone" dataKey="count" stroke="#3B82F6" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 8 }} />
                  </LineChart>
               </ResponsiveContainer>
            </div>
         </Card>
      </div>
    </div>
  );
}

const Activity = ({ size, ...props }) => <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline></svg>;
