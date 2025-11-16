'use client';

import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { BarChart3, Eye, FolderKanban, Mail, Users, FileText, MessageSquare, CheckCircle, Clock } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { format } from 'date-fns';

interface AnalyticsData {
  stats: {
    total: {
      projects: number;
      articles: number;
      contacts: number;
      comments: number;
      pageViews: number;
      projectViews: number;
      articleViews: number;
      users: number;
      pendingComments: number;
      approvedComments: number;
    };
    recent: {
      contacts: number;
      pageViews: number;
      projectViews: number;
      articles: number;
      comments: number;
    };
  };
  topProjects: Array<{
    id: string;
    title: string;
    views: number;
  }>;
  topArticles: Array<{
    id: string;
    slug: string;
    title: string;
    views: number;
    category: {
      name: string;
      color: string | null;
    };
  }>;
  recentContacts: Array<{
    id: string;
    name: string;
    email: string;
    message: string;
    status: string;
    createdAt: string;
  }>;
  dailyViews: Array<{
    date: string;
    count: number;
  }>;
}

async function fetchAnalytics(): Promise<AnalyticsData> {
  const response = await fetch('/api/analytics');
  if (!response.ok) throw new Error('Failed to fetch analytics');
  return response.json();
}

export function AnalyticsDashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ['analytics'],
    queryFn: fetchAnalytics,
    refetchInterval: 60000, // Refetch every minute
  });

  if (isLoading) {
    return <div className="text-center py-8">Loading analytics...</div>;
  }

  if (!data) {
    return <div className="text-center py-8 text-red-500">Failed to load analytics</div>;
  }

  const stats = [
    {
      title: 'Total Projects',
      value: data.stats.total.projects,
      icon: FolderKanban,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100',
    },
    {
      title: 'Total Articles',
      value: data.stats.total.articles,
      recent: `+${data.stats.recent.articles} (30d)`,
      icon: FileText,
      color: 'text-indigo-600',
      bgColor: 'bg-indigo-100',
    },
    {
      title: 'Article Views',
      value: data.stats.total.articleViews.toLocaleString(),
      icon: Eye,
      color: 'text-green-600',
      bgColor: 'bg-green-100',
    },
    {
      title: 'Total Comments',
      value: data.stats.total.comments,
      recent: `+${data.stats.recent.comments} (30d)`,
      icon: MessageSquare,
      color: 'text-cyan-600',
      bgColor: 'bg-cyan-100',
    },
    {
      title: 'Pending Comments',
      value: data.stats.total.pendingComments,
      icon: Clock,
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-100',
    },
    {
      title: 'Approved Comments',
      value: data.stats.total.approvedComments,
      icon: CheckCircle,
      color: 'text-emerald-600',
      bgColor: 'bg-emerald-100',
    },
    {
      title: 'Total Contacts',
      value: data.stats.total.contacts,
      recent: `+${data.stats.recent.contacts} (30d)`,
      icon: Mail,
      color: 'text-purple-600',
      bgColor: 'bg-purple-100',
    },
    {
      title: 'Total Users',
      value: data.stats.total.users,
      icon: Users,
      color: 'text-orange-600',
      bgColor: 'bg-orange-100',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.title}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  {stat.title}
                </CardTitle>
                <div className={`p-2 rounded-lg ${stat.bgColor}`}>
                  <Icon className={`h-4 w-4 ${stat.color}`} />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
                {stat.recent && (
                  <p className="text-xs text-muted-foreground mt-1">
                    {stat.recent}
                  </p>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Page Views Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Page Views (Last 30 Days)</CardTitle>
          <CardDescription>Daily visitor traffic</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.dailyViews}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  dataKey="date"
                  tickFormatter={(date) => format(new Date(date), 'MMM dd')}
                />
                <YAxis />
                <Tooltip
                  labelFormatter={(date) => format(new Date(date), 'MMM dd, yyyy')}
                />
                <Line
                  type="monotone"
                  dataKey="count"
                  stroke="#3b82f6"
                  strokeWidth={2}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        {/* Top Projects */}
        <Card>
          <CardHeader>
            <CardTitle>Top Projects</CardTitle>
            <CardDescription>Most viewed projects</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {data.topProjects.map((project, index) => (
                <div key={project.id} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="font-semibold text-sm text-muted-foreground">
                      #{index + 1}
                    </div>
                    <div>
                      <p className="font-medium">{project.title}</p>
                      <p className="text-sm text-muted-foreground">
                        {project.views} views
                      </p>
                    </div>
                  </div>
                  <Badge variant="secondary">
                    <Eye className="w-3 h-3 mr-1" />
                    {project.views}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Top Articles */}
        <Card>
          <CardHeader>
            <CardTitle>Top Articles</CardTitle>
            <CardDescription>Most viewed articles</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {data.topArticles.map((article, index) => (
                <div key={article.id} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="font-semibold text-sm text-muted-foreground">
                      #{index + 1}
                    </div>
                    <div>
                      <p className="font-medium">{article.title}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge
                          variant="secondary"
                          style={{
                            backgroundColor: article.category.color ? `${article.category.color}20` : undefined,
                            color: article.category.color || undefined,
                          }}
                        >
                          {article.category.name}
                        </Badge>
                        <p className="text-sm text-muted-foreground">
                          {article.views} views
                        </p>
                      </div>
                    </div>
                  </div>
                  <Badge variant="secondary">
                    <Eye className="w-3 h-3 mr-1" />
                    {article.views}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Contacts */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Contacts</CardTitle>
          <CardDescription>Latest messages from visitors</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {data.recentContacts.slice(0, 5).map((contact) => (
              <div key={contact.id} className="space-y-1">
                <div className="flex items-center justify-between">
                  <p className="font-medium text-sm">{contact.name}</p>
                  <Badge variant={contact.status === 'UNREAD' ? 'default' : 'secondary'}>
                    {contact.status}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground">{contact.email}</p>
                <p className="text-sm line-clamp-2">{contact.message}</p>
                <p className="text-xs text-muted-foreground">
                  {format(new Date(contact.createdAt), 'MMM dd, yyyy')}
                </p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
