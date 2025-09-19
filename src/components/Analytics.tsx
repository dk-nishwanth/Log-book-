import { TrendingUp, TrendingDown, Users, Calendar } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Bar, BarChart, Line, LineChart, Pie, PieChart, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";

export function Analytics() {
  const monthlyLectures = [
    { month: "Jan", guestLectures: 12, routine: 25, events: 3 },
    { month: "Feb", guestLectures: 15, routine: 28, events: 2 },
    { month: "Mar", guestLectures: 18, routine: 30, events: 5 },
    { month: "Apr", guestLectures: 14, routine: 27, events: 4 },
    { month: "May", guestLectures: 20, routine: 32, events: 6 },
    { month: "Jun", guestLectures: 16, routine: 29, events: 3 },
  ];

  const participationTrend = [
    { month: "Jan", students: 850 },
    { month: "Feb", students: 920 },
    { month: "Mar", students: 1050 },
    { month: "Apr", students: 980 },
    { month: "May", students: 1150 },
    { month: "Jun", students: 1080 },
  ];

  const categoryDistribution = [
    { name: "Guest Lectures", value: 156, color: "#3B82F6" },
    { name: "Routine Classes", value: 200, color: "#6B7280" },
    { name: "Events", value: 35, color: "#8B5CF6" },
    { name: "Other", value: 25, color: "#F59E0B" },
  ];

  const topStaff = [
    { name: "Dr. Sarah Johnson", logs: 45, students: 1200 },
    { name: "Prof. Michael Chen", logs: 38, students: 980 },
    { name: "Dr. Emily Davis", logs: 42, students: 1150 },
    { name: "Prof. David Wilson", logs: 35, students: 850 },
  ];

  const metrics = [
    {
      title: "Total Logs",
      value: "416",
      change: "+12%",
      trend: "up",
      icon: Calendar,
      color: "text-blue-600"
    },
    {
      title: "Active Staff",
      value: "12",
      change: "+2",
      trend: "up",
      icon: Users,
      color: "text-emerald-600"
    },
    {
      title: "Avg Students/Session",
      value: "42",
      change: "+8%",
      trend: "up",
      icon: TrendingUp,
      color: "text-purple-600"
    },
    {
      title: "Guest Lectures",
      value: "156",
      change: "-5%",
      trend: "down",
      icon: TrendingDown,
      color: "text-orange-600"
    }
  ];

  return (
    <div className="p-8 space-y-6">
      <div>
        <h1 className="text-3xl mb-2">Analytics Dashboard</h1>
        <p className="text-muted-foreground">
          Comprehensive insights into educational activities and staff performance.
        </p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {metrics.map((metric, index) => {
          const Icon = metric.icon;
          return (
            <Card key={index} className="shadow-lg">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">{metric.title}</p>
                    <p className="text-2xl font-bold mt-1">{metric.value}</p>
                    <div className="flex items-center mt-2">
                      <span className={`text-sm ${metric.trend === 'up' ? 'text-emerald-600' : 'text-red-600'}`}>
                        {metric.change}
                      </span>
                      <span className="text-xs text-muted-foreground ml-1">vs last month</span>
                    </div>
                  </div>
                  <div className={`h-10 w-10 rounded-lg bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 flex items-center justify-center`}>
                    <Icon className={`h-5 w-5 ${metric.color}`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Activity Chart */}
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle>Monthly Activity Breakdown</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={monthlyLectures}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="month" className="text-muted-foreground" />
                <YAxis className="text-muted-foreground" />
                <Tooltip 
                  contentStyle={{
                    background: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px'
                  }}
                />
                <Legend />
                <Bar dataKey="guestLectures" name="Guest Lectures" fill="#3B82F6" radius={[2, 2, 0, 0]} />
                <Bar dataKey="routine" name="Routine" fill="#6B7280" radius={[2, 2, 0, 0]} />
                <Bar dataKey="events" name="Events" fill="#8B5CF6" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Student Participation Trend */}
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle>Student Participation Trend</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={participationTrend}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="month" className="text-muted-foreground" />
                <YAxis className="text-muted-foreground" />
                <Tooltip 
                  contentStyle={{
                    background: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px'
                  }}
                />
                <Line 
                  type="monotone" 
                  dataKey="students" 
                  stroke="#3B82F6" 
                  strokeWidth={3}
                  dot={{ fill: '#3B82F6', strokeWidth: 2, r: 5 }}
                  activeDot={{ r: 8 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category Distribution */}
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle>Activity Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={categoryDistribution}
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {categoryDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{
                    background: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px'
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Top Performing Staff */}
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle>Top Performing Staff</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {topStaff.map((staff, index) => (
                <div key={index} className="flex items-center justify-between p-4 rounded-lg bg-muted/50">
                  <div>
                    <h4 className="font-medium">{staff.name}</h4>
                    <p className="text-sm text-muted-foreground">
                      {staff.logs} logs • {staff.students} students
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="h-2 w-24 bg-muted rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-gradient-to-r from-blue-500 to-blue-600 rounded-full"
                        style={{ width: `${(staff.logs / 50) * 100}%` }}
                      />
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      {Math.round((staff.logs / 50) * 100)}% efficiency
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}