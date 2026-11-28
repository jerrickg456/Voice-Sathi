import { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { useQuery } from '@tanstack/react-query';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  Mic, Home, FileText, Folder, Bell, Settings, LogOut, 
  User, BookmarkIcon, ClipboardList, TrendingUp, Clock,
  CheckCircle2, XCircle, AlertCircle, ChevronRight, Search,
  Download, HelpCircle, Shield, PlusCircle
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useBookmarks } from '@/contexts/BookmarkContext';
import { useApplications, ApplicationStatus } from '@/contexts/ApplicationContext';
import { useDocuments } from '@/contexts/DocumentContext';
import { useNotifications } from '@/contexts/NotificationContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { translations } from '@/lib/translations';
import type { Scheme } from "@shared/schema";

const getStatusColor = (status: ApplicationStatus) => {
  switch (status) {
    case 'approved': return 'bg-green-100 text-green-800 border-green-200';
    case 'rejected': return 'bg-red-100 text-red-800 border-red-200';
    case 'submitted': return 'bg-blue-100 text-blue-800 border-blue-200';
    case 'under-review': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    case 'pending-documents': return 'bg-orange-100 text-orange-800 border-orange-200';
    default: return 'bg-gray-100 text-gray-800 border-gray-200';
  }
};

const getStatusIcon = (status: ApplicationStatus) => {
  switch (status) {
    case 'approved': return <CheckCircle2 className="w-4 h-4 text-green-600" />;
    case 'rejected': return <XCircle className="w-4 h-4 text-red-600" />;
    case 'under-review': return <Clock className="w-4 h-4 text-yellow-600" />;
    case 'pending-documents': return <AlertCircle className="w-4 h-4 text-orange-600" />;
    default: return <FileText className="w-4 h-4 text-gray-600" />;
  }
};

export default function Dashboard() {
  const [, setLocation] = useLocation();
  const { user, logout } = useAuth();
  const { bookmarks, getBookmarkCount } = useBookmarks();
  const { applications, getApplicationStats } = useApplications();
  const { documents, getDocumentCount } = useDocuments();
  const { notifications, unreadCount } = useNotifications();
  const { language } = useLanguage();
  const t = translations[language] || translations.en;

  const [activeTab, setActiveTab] = useState('overview');

  // Fetch schemes for bookmarked items
  const { data: allSchemes = [] } = useQuery<Scheme[]>({
    queryKey: ['/api/schemes'],
    queryFn: async () => {
      const response = await fetch('/api/schemes');
      if (!response.ok) throw new Error('Failed to fetch schemes');
      return response.json();
    }
  });

  const stats = getApplicationStats();
  const bookmarkCount = getBookmarkCount();
  const documentCount = getDocumentCount();

  // Get bookmarked schemes with details
  const bookmarkedSchemes = allSchemes.filter(scheme => 
    bookmarks.some(b => b.schemeId === scheme.id)
  );

  const handleLogout = async () => {
    await logout();
    setLocation('/');
  };

  if (!user) {
    setLocation('/login');
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-gov-blue text-white shadow-lg sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setLocation('/')}>
            <div className="bg-white p-2 rounded-lg">
              <Mic className="text-gov-blue w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold">VoiceSathi</h1>
              <p className="text-blue-200 text-xs">Dashboard</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <Button 
              variant="ghost" 
              size="sm" 
              className="relative p-2 hover:bg-blue-600"
              onClick={() => setActiveTab('notifications')}
            >
              <Bell className="text-white w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </Button>
            <Button variant="ghost" size="sm" className="p-2 hover:bg-blue-600">
              <Settings className="text-white w-5 h-5" />
            </Button>
            <div className="flex items-center space-x-3">
              <Avatar className="w-8 h-8">
                <AvatarImage src={user.avatar} />
                <AvatarFallback className="bg-gov-orange text-white">
                  {user.username.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <span className="text-sm hidden md:block">{user.username}</span>
            </div>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <aside className="w-64 bg-white shadow-lg min-h-[calc(100vh-70px)] hidden lg:block">
          <nav className="p-4 space-y-2">
            <Button 
              variant={activeTab === 'overview' ? 'secondary' : 'ghost'} 
              className="w-full justify-start"
              onClick={() => setActiveTab('overview')}
            >
              <TrendingUp className="w-4 h-4 mr-3" />
              Overview
            </Button>
            <Button 
              variant={activeTab === 'applications' ? 'secondary' : 'ghost'} 
              className="w-full justify-start"
              onClick={() => setActiveTab('applications')}
            >
              <ClipboardList className="w-4 h-4 mr-3" />
              My Applications
              <Badge className="ml-auto">{stats.total}</Badge>
            </Button>
            <Button 
              variant={activeTab === 'bookmarks' ? 'secondary' : 'ghost'} 
              className="w-full justify-start"
              onClick={() => setActiveTab('bookmarks')}
            >
              <BookmarkIcon className="w-4 h-4 mr-3" />
              Saved Schemes
              <Badge className="ml-auto">{bookmarkCount}</Badge>
            </Button>
            <Button 
              variant={activeTab === 'documents' ? 'secondary' : 'ghost'} 
              className="w-full justify-start"
              onClick={() => setActiveTab('documents')}
            >
              <Folder className="w-4 h-4 mr-3" />
              Document Vault
              <Badge className="ml-auto">{documentCount}</Badge>
            </Button>
            <Button 
              variant={activeTab === 'notifications' ? 'secondary' : 'ghost'} 
              className="w-full justify-start"
              onClick={() => setActiveTab('notifications')}
            >
              <Bell className="w-4 h-4 mr-3" />
              Notifications
              {unreadCount > 0 && <Badge variant="destructive" className="ml-auto">{unreadCount}</Badge>}
            </Button>

            <div className="pt-4 border-t mt-4">
              <Button 
                variant="ghost" 
                className="w-full justify-start"
                onClick={() => setLocation('/')}
              >
                <Home className="w-4 h-4 mr-3" />
                Back to Home
              </Button>
              <Button 
                variant="ghost" 
                className="w-full justify-start"
                onClick={() => setLocation('/help')}
              >
                <HelpCircle className="w-4 h-4 mr-3" />
                Help & Support
              </Button>
              {user.role === 'admin' && (
                <Button 
                  variant="ghost" 
                  className="w-full justify-start text-purple-600"
                  onClick={() => setLocation('/admin')}
                >
                  <Shield className="w-4 h-4 mr-3" />
                  Admin Panel
                </Button>
              )}
              <Button 
                variant="ghost" 
                className="w-full justify-start text-red-600 hover:text-red-700 hover:bg-red-50"
                onClick={handleLogout}
              >
                <LogOut className="w-4 h-4 mr-3" />
                Logout
              </Button>
            </div>
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-6">
          {/* Welcome Banner */}
          {activeTab === 'overview' && (
            <div className="bg-gradient-to-r from-gov-blue to-blue-600 rounded-xl p-6 text-white mb-6">
              <h2 className="text-2xl font-bold mb-2">Welcome back, {user.username}!</h2>
              <p className="text-blue-100">Track your applications and discover new government schemes.</p>
              <div className="flex gap-3 mt-4">
                <Button 
                  className="bg-white text-gov-blue hover:bg-blue-50"
                  onClick={() => setLocation('/')}
                >
                  <Search className="w-4 h-4 mr-2" />
                  Find Schemes
                </Button>
                <Button 
                  variant="outline" 
                  className="text-white border-white hover:bg-white/10"
                  onClick={() => setActiveTab('applications')}
                >
                  <ClipboardList className="w-4 h-4 mr-2" />
                  Track Applications
                </Button>
              </div>
            </div>
          )}

          {/* Stats Cards */}
          {activeTab === 'overview' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => setActiveTab('applications')}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-500">Total Applications</p>
                      <p className="text-3xl font-bold text-gov-blue">{stats.total}</p>
                    </div>
                    <div className="bg-blue-100 p-3 rounded-full">
                      <ClipboardList className="w-6 h-6 text-gov-blue" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-500">Approved</p>
                      <p className="text-3xl font-bold text-green-600">{stats.approved}</p>
                    </div>
                    <div className="bg-green-100 p-3 rounded-full">
                      <CheckCircle2 className="w-6 h-6 text-green-600" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-500">Under Review</p>
                      <p className="text-3xl font-bold text-yellow-600">{stats.pending}</p>
                    </div>
                    <div className="bg-yellow-100 p-3 rounded-full">
                      <Clock className="w-6 h-6 text-yellow-600" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => setActiveTab('bookmarks')}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-500">Saved Schemes</p>
                      <p className="text-3xl font-bold text-gov-orange">{bookmarkCount}</p>
                    </div>
                    <div className="bg-orange-100 p-3 rounded-full">
                      <BookmarkIcon className="w-6 h-6 text-gov-orange" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Recent Applications */}
          {activeTab === 'overview' && applications.length > 0 && (
            <Card className="mb-6">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Recent Applications</CardTitle>
                  <Button variant="ghost" size="sm" onClick={() => setActiveTab('applications')}>
                    View All <ChevronRight className="w-4 h-4 ml-1" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {applications.slice(0, 3).map(app => (
                    <div key={app.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div className="flex items-center space-x-4">
                        {getStatusIcon(app.status)}
                        <div>
                          <p className="font-medium">{app.schemeName}</p>
                          <p className="text-sm text-gray-500">ID: {app.trackingId}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        <Badge className={getStatusColor(app.status)}>
                          {app.status.replace('-', ' ').toUpperCase()}
                        </Badge>
                        <Button variant="outline" size="sm" onClick={() => setLocation(`/scheme/${app.schemeId}`)}>
                          View
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Applications Tab */}
          {activeTab === 'applications' && (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>My Applications</CardTitle>
                    <CardDescription>Track and manage your scheme applications</CardDescription>
                  </div>
                  <Button onClick={() => setLocation('/')}>
                    <PlusCircle className="w-4 h-4 mr-2" />
                    New Application
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {applications.length === 0 ? (
                  <div className="text-center py-10">
                    <ClipboardList className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500 mb-4">No applications yet</p>
                    <Button onClick={() => setLocation('/')}>Browse Schemes</Button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {applications.map(app => (
                      <div key={app.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                        <div className="flex items-start justify-between mb-3">
                          <div>
                            <h4 className="font-semibold text-lg">{app.schemeName}</h4>
                            <p className="text-sm text-gray-500">Tracking ID: {app.trackingId}</p>
                          </div>
                          <Badge className={getStatusColor(app.status)}>
                            {app.status.replace('-', ' ').toUpperCase()}
                          </Badge>
                        </div>
                        
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm mb-4">
                          <div>
                            <p className="text-gray-500">Applied On</p>
                            <p className="font-medium">{new Date(app.appliedAt).toLocaleDateString()}</p>
                          </div>
                          <div>
                            <p className="text-gray-500">Last Updated</p>
                            <p className="font-medium">{new Date(app.updatedAt).toLocaleDateString()}</p>
                          </div>
                          <div>
                            <p className="text-gray-500">Documents</p>
                            <p className="font-medium">{app.documents.length} uploaded</p>
                          </div>
                          <div>
                            <p className="text-gray-500">Est. Processing</p>
                            <p className="font-medium">{app.estimatedProcessingDays} days</p>
                          </div>
                        </div>

                        {app.nextSteps && app.nextSteps.length > 0 && (
                          <div className="bg-gray-50 rounded-lg p-3 mb-3">
                            <p className="text-sm font-medium text-gray-700 mb-2">Next Steps:</p>
                            <ul className="text-sm text-gray-600 space-y-1">
                              {app.nextSteps.map((step, i) => (
                                <li key={i} className="flex items-center">
                                  <ChevronRight className="w-3 h-3 mr-2 text-gov-blue" />
                                  {step}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        <div className="flex gap-2">
                          <Button variant="outline" size="sm" onClick={() => setLocation(`/scheme/${app.schemeId}`)}>
                            View Scheme
                          </Button>
                          <Button variant="outline" size="sm">
                            <Download className="w-4 h-4 mr-2" />
                            Download Receipt
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Bookmarks Tab */}
          {activeTab === 'bookmarks' && (
            <Card>
              <CardHeader>
                <CardTitle>Saved Schemes</CardTitle>
                <CardDescription>Schemes you've bookmarked for later</CardDescription>
              </CardHeader>
              <CardContent>
                {bookmarkedSchemes.length === 0 ? (
                  <div className="text-center py-10">
                    <BookmarkIcon className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500 mb-4">No saved schemes yet</p>
                    <Button onClick={() => setLocation('/')}>Browse Schemes</Button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {bookmarkedSchemes.map(scheme => (
                      <Card key={scheme.id} className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => setLocation(`/scheme/${scheme.id}`)}>
                        <CardContent className="p-4">
                          <div className="flex items-start gap-4">
                            {scheme.image && (
                              <img 
                                src={scheme.image} 
                                alt="" 
                                className="w-16 h-16 object-cover rounded-lg"
                              />
                            )}
                            <div className="flex-1">
                              <h4 className="font-semibold">{(scheme.title as any)[language] || scheme.title.en}</h4>
                              <p className="text-sm text-gray-500">{(scheme.type as any)[language] || scheme.type.en}</p>
                              <Badge variant="outline" className="mt-2">{scheme.category}</Badge>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Documents Tab */}
          {activeTab === 'documents' && (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Document Vault</CardTitle>
                    <CardDescription>Securely store your documents for quick applications</CardDescription>
                  </div>
                  <Button>
                    <PlusCircle className="w-4 h-4 mr-2" />
                    Upload Document
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {documents.length === 0 ? (
                  <div className="text-center py-10">
                    <Folder className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500 mb-4">No documents uploaded yet</p>
                    <Button>Upload Your First Document</Button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {documents.map(doc => (
                      <Card key={doc.id} className="hover:shadow-md transition-shadow">
                        <CardContent className="p-4">
                          <div className="flex items-center space-x-3">
                            <div className="bg-blue-100 p-3 rounded-lg">
                              <FileText className="w-6 h-6 text-gov-blue" />
                            </div>
                            <div className="flex-1">
                              <p className="font-medium">{doc.name}</p>
                              <p className="text-sm text-gray-500">{doc.type}</p>
                              {doc.verified && (
                                <Badge variant="outline" className="text-green-600 border-green-200 mt-1">
                                  <CheckCircle2 className="w-3 h-3 mr-1" />
                                  Verified
                                </Badge>
                              )}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Notifications Tab */}
          {activeTab === 'notifications' && (
            <Card>
              <CardHeader>
                <CardTitle>Notifications</CardTitle>
                <CardDescription>Stay updated with your applications and new schemes</CardDescription>
              </CardHeader>
              <CardContent>
                {notifications.length === 0 ? (
                  <div className="text-center py-10">
                    <Bell className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500">No notifications</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {notifications.map(notification => (
                      <div 
                        key={notification.id} 
                        className={`p-4 rounded-lg border ${notification.read ? 'bg-gray-50' : 'bg-blue-50 border-blue-200'}`}
                      >
                        <div className="flex items-start justify-between">
                          <div>
                            <p className="font-medium">{notification.title}</p>
                            <p className="text-sm text-gray-600 mt-1">{notification.message}</p>
                            <p className="text-xs text-gray-400 mt-2">
                              {new Date(notification.createdAt).toLocaleString()}
                            </p>
                          </div>
                          {!notification.read && (
                            <div className="w-2 h-2 bg-blue-500 rounded-full" />
                          )}
                        </div>
                        {notification.actionUrl && (
                          <Button 
                            variant="link" 
                            className="p-0 h-auto mt-2 text-gov-blue"
                            onClick={() => setLocation(notification.actionUrl!)}
                          >
                            {notification.actionLabel || 'View'} <ChevronRight className="w-4 h-4 ml-1" />
                          </Button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Empty state for overview when no data */}
          {activeTab === 'overview' && applications.length === 0 && bookmarkCount === 0 && (
            <Card>
              <CardContent className="text-center py-12">
                <div className="bg-blue-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Search className="w-10 h-10 text-gov-blue" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Get Started</h3>
                <p className="text-gray-500 mb-6 max-w-md mx-auto">
                  Explore government schemes, save your favorites, and track your applications all in one place.
                </p>
                <div className="flex gap-3 justify-center">
                  <Button onClick={() => setLocation('/')}>
                    <Search className="w-4 h-4 mr-2" />
                    Find Schemes
                  </Button>
                  <Button variant="outline" onClick={() => setActiveTab('documents')}>
                    <Folder className="w-4 h-4 mr-2" />
                    Upload Documents
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </main>
      </div>
    </div>
  );
}
