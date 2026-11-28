import { useState } from 'react';
import { useLocation } from 'wouter';
import { useQuery } from '@tanstack/react-query';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  Mic, Home, Settings, Shield, Users, FileText, 
  BarChart3, PlusCircle, Pencil, Trash2, Search,
  TrendingUp, Clock, CheckCircle2, XCircle, AlertCircle,
  Eye, Download, Filter, MoreVertical, RefreshCw
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import type { Scheme } from "@shared/schema";

// Mock analytics data
const ANALYTICS = {
  totalUsers: 15432,
  activeUsers: 3245,
  totalSchemes: 25,
  totalApplications: 8765,
  approvedApplications: 5234,
  pendingApplications: 2341,
  rejectedApplications: 1190,
  monthlyGrowth: 23.5,
  topSchemes: [
    { name: 'PM-KISAN Scheme', applications: 2345, growth: 15 },
    { name: 'Ayushman Bharat', applications: 1876, growth: 22 },
    { name: 'PMAY', applications: 1456, growth: 8 },
    { name: 'PM Ujjwala Yojana', applications: 987, growth: 12 },
    { name: 'Ration Card Services', applications: 876, growth: 5 }
  ],
  recentActivity: [
    { type: 'user', action: 'New user registered', user: 'john_doe', time: '2 minutes ago' },
    { type: 'application', action: 'Application submitted', user: 'jane_smith', scheme: 'PM-KISAN', time: '5 minutes ago' },
    { type: 'application', action: 'Application approved', user: 'raj_kumar', scheme: 'Ayushman Bharat', time: '10 minutes ago' },
    { type: 'scheme', action: 'Scheme updated', scheme: 'PMAY', time: '15 minutes ago' },
    { type: 'user', action: 'User profile updated', user: 'priya_sharma', time: '20 minutes ago' }
  ]
};

// Mock users data
const MOCK_USERS = [
  { id: '1', username: 'demo_user', email: 'demo@voicesathi.com', role: 'user', status: 'active', lastLogin: '2024-01-15' },
  { id: '2', username: 'admin', email: 'admin@voicesathi.com', role: 'admin', status: 'active', lastLogin: '2024-01-16' },
  { id: '3', username: 'test_user', email: 'test@example.com', role: 'user', status: 'active', lastLogin: '2024-01-14' },
  { id: '4', username: 'ramesh_k', email: 'ramesh@gmail.com', role: 'user', status: 'inactive', lastLogin: '2024-01-10' },
  { id: '5', username: 'priya_s', email: 'priya@outlook.com', role: 'user', status: 'active', lastLogin: '2024-01-15' },
];

export default function AdminPanel() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [searchQuery, setSearchQuery] = useState('');

  // Fetch schemes
  const { data: schemes = [], refetch } = useQuery<Scheme[]>({
    queryKey: ['/api/schemes'],
    queryFn: async () => {
      const response = await fetch('/api/schemes');
      if (!response.ok) throw new Error('Failed to fetch schemes');
      return response.json();
    }
  });

  // Check if admin
  if (!user || user.role !== 'admin') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="text-center py-12">
            <Shield className="w-16 h-16 text-red-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold mb-2">Access Denied</h2>
            <p className="text-gray-500 mb-6">You don't have admin permissions to access this page.</p>
            <Button onClick={() => setLocation('/')}>Go to Home</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const filteredUsers = MOCK_USERS.filter(u =>
    u.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredSchemes = schemes.filter(s => {
    const title = (s.title as any).en || '';
    return title.toLowerCase().includes(searchQuery.toLowerCase());
  });

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-purple-700 text-white shadow-lg sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setLocation('/')}>
            <div className="bg-white p-2 rounded-lg">
              <Shield className="text-purple-700 w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold">Admin Panel</h1>
              <p className="text-purple-200 text-xs">VoiceSathi Management</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <Button variant="ghost" size="sm" className="text-white hover:bg-purple-600" onClick={() => refetch()}>
              <RefreshCw className="w-4 h-4 mr-2" />
              Refresh
            </Button>
            <Button variant="ghost" size="sm" className="text-white hover:bg-purple-600" onClick={() => setLocation('/dashboard')}>
              <Home className="w-4 h-4 mr-2" />
              Dashboard
            </Button>
            <Avatar className="w-8 h-8">
              <AvatarFallback className="bg-purple-500">A</AvatarFallback>
            </Avatar>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <aside className="w-64 bg-white shadow-lg min-h-[calc(100vh-70px)]">
          <nav className="p-4 space-y-2">
            <Button 
              variant={activeTab === 'dashboard' ? 'secondary' : 'ghost'} 
              className="w-full justify-start"
              onClick={() => setActiveTab('dashboard')}
            >
              <BarChart3 className="w-4 h-4 mr-3" />
              Dashboard
            </Button>
            <Button 
              variant={activeTab === 'users' ? 'secondary' : 'ghost'} 
              className="w-full justify-start"
              onClick={() => setActiveTab('users')}
            >
              <Users className="w-4 h-4 mr-3" />
              Users
              <Badge className="ml-auto">{MOCK_USERS.length}</Badge>
            </Button>
            <Button 
              variant={activeTab === 'schemes' ? 'secondary' : 'ghost'} 
              className="w-full justify-start"
              onClick={() => setActiveTab('schemes')}
            >
              <FileText className="w-4 h-4 mr-3" />
              Schemes
              <Badge className="ml-auto">{schemes.length}</Badge>
            </Button>
            <Button 
              variant={activeTab === 'analytics' ? 'secondary' : 'ghost'} 
              className="w-full justify-start"
              onClick={() => setActiveTab('analytics')}
            >
              <TrendingUp className="w-4 h-4 mr-3" />
              Analytics
            </Button>
            <Button 
              variant={activeTab === 'settings' ? 'secondary' : 'ghost'} 
              className="w-full justify-start"
              onClick={() => setActiveTab('settings')}
            >
              <Settings className="w-4 h-4 mr-3" />
              Settings
            </Button>
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-6">
          {/* Dashboard Tab */}
          {activeTab === 'dashboard' && (
            <>
              {/* Stats Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-500">Total Users</p>
                        <p className="text-3xl font-bold text-purple-600">{ANALYTICS.totalUsers.toLocaleString()}</p>
                        <p className="text-xs text-green-600 mt-1">+{ANALYTICS.monthlyGrowth}% this month</p>
                      </div>
                      <div className="bg-purple-100 p-3 rounded-full">
                        <Users className="w-6 h-6 text-purple-600" />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-500">Total Applications</p>
                        <p className="text-3xl font-bold text-blue-600">{ANALYTICS.totalApplications.toLocaleString()}</p>
                      </div>
                      <div className="bg-blue-100 p-3 rounded-full">
                        <FileText className="w-6 h-6 text-blue-600" />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-500">Approved</p>
                        <p className="text-3xl font-bold text-green-600">{ANALYTICS.approvedApplications.toLocaleString()}</p>
                      </div>
                      <div className="bg-green-100 p-3 rounded-full">
                        <CheckCircle2 className="w-6 h-6 text-green-600" />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-500">Pending Review</p>
                        <p className="text-3xl font-bold text-yellow-600">{ANALYTICS.pendingApplications.toLocaleString()}</p>
                      </div>
                      <div className="bg-yellow-100 p-3 rounded-full">
                        <Clock className="w-6 h-6 text-yellow-600" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Top Schemes */}
                <Card>
                  <CardHeader>
                    <CardTitle>Top Performing Schemes</CardTitle>
                    <CardDescription>Based on application count</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {ANALYTICS.topSchemes.map((scheme, index) => (
                        <div key={index} className="flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                            <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center text-purple-600 font-bold text-sm">
                              {index + 1}
                            </div>
                            <div>
                              <p className="font-medium">{scheme.name}</p>
                              <p className="text-sm text-gray-500">{scheme.applications} applications</p>
                            </div>
                          </div>
                          <Badge variant="outline" className="text-green-600">
                            +{scheme.growth}%
                          </Badge>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* Recent Activity */}
                <Card>
                  <CardHeader>
                    <CardTitle>Recent Activity</CardTitle>
                    <CardDescription>Latest system events</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {ANALYTICS.recentActivity.map((activity, index) => (
                        <div key={index} className="flex items-start space-x-3">
                          <div className={`p-2 rounded-full ${
                            activity.type === 'user' ? 'bg-blue-100' : 
                            activity.type === 'application' ? 'bg-green-100' : 'bg-orange-100'
                          }`}>
                            {activity.type === 'user' ? <Users className="w-4 h-4 text-blue-600" /> :
                             activity.type === 'application' ? <FileText className="w-4 h-4 text-green-600" /> :
                             <Settings className="w-4 h-4 text-orange-600" />}
                          </div>
                          <div className="flex-1">
                            <p className="text-sm">
                              <span className="font-medium">{activity.action}</span>
                              {activity.user && <span className="text-gray-500"> by {activity.user}</span>}
                              {activity.scheme && <span className="text-gray-500"> - {activity.scheme}</span>}
                            </p>
                            <p className="text-xs text-gray-400">{activity.time}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </>
          )}

          {/* Users Tab */}
          {activeTab === 'users' && (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>User Management</CardTitle>
                    <CardDescription>Manage all registered users</CardDescription>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <Input
                        className="pl-10 w-64"
                        placeholder="Search users..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                      />
                    </div>
                    <Button>
                      <PlusCircle className="w-4 h-4 mr-2" />
                      Add User
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-3 px-4 font-medium text-gray-500">User</th>
                        <th className="text-left py-3 px-4 font-medium text-gray-500">Email</th>
                        <th className="text-left py-3 px-4 font-medium text-gray-500">Role</th>
                        <th className="text-left py-3 px-4 font-medium text-gray-500">Status</th>
                        <th className="text-left py-3 px-4 font-medium text-gray-500">Last Login</th>
                        <th className="text-left py-3 px-4 font-medium text-gray-500">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredUsers.map(u => (
                        <tr key={u.id} className="border-b hover:bg-gray-50">
                          <td className="py-3 px-4">
                            <div className="flex items-center space-x-3">
                              <Avatar className="w-8 h-8">
                                <AvatarFallback>{u.username.charAt(0).toUpperCase()}</AvatarFallback>
                              </Avatar>
                              <span className="font-medium">{u.username}</span>
                            </div>
                          </td>
                          <td className="py-3 px-4 text-gray-600">{u.email}</td>
                          <td className="py-3 px-4">
                            <Badge variant={u.role === 'admin' ? 'destructive' : 'outline'}>
                              {u.role}
                            </Badge>
                          </td>
                          <td className="py-3 px-4">
                            <Badge variant={u.status === 'active' ? 'default' : 'secondary'}>
                              {u.status}
                            </Badge>
                          </td>
                          <td className="py-3 px-4 text-gray-600">{u.lastLogin}</td>
                          <td className="py-3 px-4">
                            <div className="flex items-center space-x-2">
                              <Button variant="ghost" size="sm">
                                <Eye className="w-4 h-4" />
                              </Button>
                              <Button variant="ghost" size="sm">
                                <Pencil className="w-4 h-4" />
                              </Button>
                              <Button variant="ghost" size="sm" className="text-red-600">
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Schemes Tab */}
          {activeTab === 'schemes' && (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Scheme Management</CardTitle>
                    <CardDescription>Manage government schemes</CardDescription>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <Input
                        className="pl-10 w-64"
                        placeholder="Search schemes..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                      />
                    </div>
                    <Button>
                      <PlusCircle className="w-4 h-4 mr-2" />
                      Add Scheme
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-3 px-4 font-medium text-gray-500">Scheme</th>
                        <th className="text-left py-3 px-4 font-medium text-gray-500">Category</th>
                        <th className="text-left py-3 px-4 font-medium text-gray-500">Type</th>
                        <th className="text-left py-3 px-4 font-medium text-gray-500">Status</th>
                        <th className="text-left py-3 px-4 font-medium text-gray-500">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredSchemes.map(scheme => (
                        <tr key={scheme.id} className="border-b hover:bg-gray-50">
                          <td className="py-3 px-4">
                            <div className="flex items-center space-x-3">
                              {scheme.image && (
                                <img src={scheme.image} alt="" className="w-10 h-10 rounded object-cover" />
                              )}
                              <span className="font-medium">{(scheme.title as any).en}</span>
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <Badge variant="outline">{scheme.category}</Badge>
                          </td>
                          <td className="py-3 px-4 text-gray-600">{(scheme.type as any).en}</td>
                          <td className="py-3 px-4">
                            <Badge variant={scheme.status === 'active' ? 'default' : 'secondary'}>
                              {scheme.status}
                            </Badge>
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex items-center space-x-2">
                              <Button variant="ghost" size="sm" onClick={() => setLocation(`/scheme/${scheme.id}`)}>
                                <Eye className="w-4 h-4" />
                              </Button>
                              <Button variant="ghost" size="sm">
                                <Pencil className="w-4 h-4" />
                              </Button>
                              <Button variant="ghost" size="sm" className="text-red-600">
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Analytics Tab */}
          {activeTab === 'analytics' && (
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Platform Analytics</CardTitle>
                  <CardDescription>Comprehensive platform statistics</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="text-center p-4 bg-gray-50 rounded-lg">
                      <p className="text-3xl font-bold text-purple-600">{ANALYTICS.totalUsers.toLocaleString()}</p>
                      <p className="text-sm text-gray-500">Total Users</p>
                    </div>
                    <div className="text-center p-4 bg-gray-50 rounded-lg">
                      <p className="text-3xl font-bold text-blue-600">{ANALYTICS.activeUsers.toLocaleString()}</p>
                      <p className="text-sm text-gray-500">Active This Week</p>
                    </div>
                    <div className="text-center p-4 bg-gray-50 rounded-lg">
                      <p className="text-3xl font-bold text-green-600">{ANALYTICS.totalSchemes}</p>
                      <p className="text-sm text-gray-500">Total Schemes</p>
                    </div>
                    <div className="text-center p-4 bg-gray-50 rounded-lg">
                      <p className="text-3xl font-bold text-orange-600">{ANALYTICS.monthlyGrowth}%</p>
                      <p className="text-sm text-gray-500">Monthly Growth</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Application Statistics</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="flex items-center space-x-4 p-4 bg-green-50 rounded-lg">
                      <CheckCircle2 className="w-10 h-10 text-green-600" />
                      <div>
                        <p className="text-2xl font-bold text-green-600">{ANALYTICS.approvedApplications.toLocaleString()}</p>
                        <p className="text-sm text-gray-500">Approved</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-4 p-4 bg-yellow-50 rounded-lg">
                      <Clock className="w-10 h-10 text-yellow-600" />
                      <div>
                        <p className="text-2xl font-bold text-yellow-600">{ANALYTICS.pendingApplications.toLocaleString()}</p>
                        <p className="text-sm text-gray-500">Pending</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-4 p-4 bg-red-50 rounded-lg">
                      <XCircle className="w-10 h-10 text-red-600" />
                      <div>
                        <p className="text-2xl font-bold text-red-600">{ANALYTICS.rejectedApplications.toLocaleString()}</p>
                        <p className="text-sm text-gray-500">Rejected</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Settings Tab */}
          {activeTab === 'settings' && (
            <Card>
              <CardHeader>
                <CardTitle>System Settings</CardTitle>
                <CardDescription>Configure platform settings</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <p className="font-medium">Maintenance Mode</p>
                      <p className="text-sm text-gray-500">Temporarily disable public access</p>
                    </div>
                    <Button variant="outline">Disabled</Button>
                  </div>
                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <p className="font-medium">Email Notifications</p>
                      <p className="text-sm text-gray-500">Send email updates to users</p>
                    </div>
                    <Button variant="outline">Enabled</Button>
                  </div>
                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <p className="font-medium">Auto-approve Applications</p>
                      <p className="text-sm text-gray-500">Automatically approve qualifying applications</p>
                    </div>
                    <Button variant="outline">Disabled</Button>
                  </div>
                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <p className="font-medium">Data Export</p>
                      <p className="text-sm text-gray-500">Export all platform data</p>
                    </div>
                    <Button>
                      <Download className="w-4 h-4 mr-2" />
                      Export
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </main>
      </div>
    </div>
  );
}
