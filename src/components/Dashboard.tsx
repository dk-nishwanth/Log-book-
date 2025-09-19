import { Calendar, Users, BookOpen, TrendingUp } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";

export function Dashboard() {
  const stats = [
    {
      title: "Total Logs",
      value: "247",
      subtitle: "This month",
      icon: Calendar,
      color: "bg-teal-50 text-teal-600 dark:bg-teal-900/20 dark:text-teal-400"
    },
    {
      title: "Guest Lectures",
      value: "32",
      subtitle: "This month",
      icon: Users,
      color: "bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400"
    },
    {
      title: "Active Staff",
      value: "18",
      subtitle: "Currently logged",
      icon: BookOpen,
      color: "bg-purple-50 text-purple-600 dark:bg-purple-900/20 dark:text-purple-400"
    },
    {
      title: "Participation Rate",
      value: "94%",
      subtitle: "Average",
      icon: TrendingUp,
      color: "bg-green-50 text-green-600 dark:bg-green-900/20 dark:text-green-400"
    }
  ];

  const recentLogs = [
    {
      id: 1,
      title: "Advanced Mathematics Workshop",
      staff: "Dr. Sarah Johnson",
      category: "Guest Lecture",
      date: "Dec 8, 2024",
      students: 45,
      status: "Completed"
    },
    {
      id: 2,
      title: "Physics Laboratory Session",
      staff: "Prof. Michael Chen",
      category: "Routine",
      date: "Dec 7, 2024",
      students: 28,
      status: "Completed"
    },
    {
      id: 3,
      title: "Annual Science Exhibition",
      staff: "Dr. Emily Davis",
      category: "Event",
      date: "Dec 6, 2024",
      students: 120,
      status: "In Progress"
    },
    {
      id: 4,
      title: "Chemistry Practical Assessment",
      staff: "Prof. David Wilson",
      category: "Routine",
      date: "Dec 5, 2024",
      students: 35,
      status: "Completed"
    }
  ];

  return (
    <div className="p-6 space-y-6">
      {/* Welcome Header */}
      <div>
        <h1 className="text-2xl font-semibold text-gray-900 dark:text-white mb-2">
          Dashboard Overview
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Monitor educational activities and track staff performance
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <Card key={index} className="border border-gray-200 dark:border-gray-700 shadow-sm">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-2xl font-semibold text-gray-900 dark:text-white">
                      {stat.value}
                    </p>
                    <p className="text-sm font-medium text-gray-900 dark:text-white mt-1">
                      {stat.title}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      {stat.subtitle}
                    </p>
                  </div>
                  <div className={`h-12 w-12 rounded-lg ${stat.color} flex items-center justify-center`}>
                    <Icon className="h-6 w-6" />
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Recent Activity */}
      <Card className="border border-gray-200 dark:border-gray-700 shadow-sm">
        <CardHeader className="pb-4">
          <CardTitle className="text-lg font-semibold text-gray-900 dark:text-white">
            Recent Activity
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-gray-200 dark:divide-gray-700">
            {recentLogs.map((log) => (
              <div key={log.id} className="p-6 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-900 dark:text-white">
                      {log.title}
                    </h4>
                    <div className="flex items-center gap-4 mt-1">
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        {log.staff}
                      </span>
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        {log.students} students
                      </span>
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        {log.date}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      log.category === 'Guest Lecture' 
                        ? 'bg-teal-100 text-teal-700 dark:bg-teal-900/20 dark:text-teal-300' :
                      log.category === 'Event' 
                        ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/20 dark:text-purple-300' :
                      'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300'
                    }`}>
                      {log.category}
                    </span>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      log.status === 'Completed'
                        ? 'bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-300'
                        : 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/20 dark:text-yellow-300'
                    }`}>
                      {log.status}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}