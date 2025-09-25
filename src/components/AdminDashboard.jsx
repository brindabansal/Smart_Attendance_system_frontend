import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Badge } from './ui/badge';
import { Alert, AlertDescription } from './ui/alert';
import { Users, Settings, Download, LogOut, Database, FileText, AlertTriangle, UserPlus, Eye, BarChart3 } from 'lucide-react';
import { StudentManagement } from './StudentManagement';
import { SystemLogs } from './SystemLogs';
import { AttendanceReport } from './AttendanceReport';

export function AdminDashboard({ user, onLogout }) {
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState({
    totalStudents: 0,
    attendanceRecords: 0,
    lastBackup: '',
    systemHealth: 'Unknown'
  });

  // Fetch dashboard stats
  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await fetch('http://127.0.0.1:5000/admin-stats');
        const data = await res.json();
        setStats({
          totalStudents: data.totalStudents,
          attendanceRecords: data.attendanceRecords,
          lastBackup: data.lastBackup,
          systemHealth: data.systemHealth
        });
      } catch (err) {
        console.error('Failed to fetch stats:', err);
      }
    };
    fetchStats();
  }, []);

  // Backup database
  const handleBackupDatabase = async () => {
    try {
      const res = await fetch('http://127.0.0.1:5000/backup-database', {
        method: 'POST',
        headers: { Role: 'admin' }
      });
      const data = await res.json();
      alert(`Database backup created: ${data.filename}`);
      setStats(prev => ({ ...prev, lastBackup: data.date }));
    } catch (err) {
      console.error(err);
      alert('Failed to create backup.');
    }
  };

  // Export Excel archive
  const handleExportArchive = async () => {
    try {
      const timestamp = new Date().toISOString().split('T')[0];
      const filename = `attendance_archive_${timestamp}.xlsx`;

      const res = await fetch('http://127.0.0.1:5000/export-attendance-archive', {
        headers: { Role: 'admin' }
      });

      if (!res.ok) throw new Error('Failed to export');

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      link.click();
    } catch (err) {
      console.error(err);
      alert('Failed to export archive.');
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div>
            <h1>Admin Dashboard</h1>
            <p className="text-muted-foreground">Welcome back, {user.name}</p>
          </div>
          <Button variant="outline" onClick={onLogout}>
            <LogOut className="w-4 h-4 mr-2" /> Logout
          </Button>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="students">Students</TabsTrigger>
            <TabsTrigger value="reports">Reports</TabsTrigger>
            <TabsTrigger value="logs">System Logs</TabsTrigger>
            <TabsTrigger value="backup">Backup</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm">Total Students</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl">{stats.totalStudents}</div>
                  <p className="text-xs text-muted-foreground">Registered in system</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm">Attendance Records</CardTitle>
                  <BarChart3 className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl">{stats.attendanceRecords}</div>
                  <p className="text-xs text-muted-foreground">Total records processed</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm">Last Backup</CardTitle>
                  <Database className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl">{stats.lastBackup}</div>
                  <p className="text-xs text-muted-foreground">Database backup</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm">System Health</CardTitle>
                  <Settings className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-2">
                    <Badge
                      variant="default"
                      className={
                        stats.systemHealth === 'Good'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-red-100 text-red-800'
                      }
                    >
                      {stats.systemHealth}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">All systems operational</p>
                </CardContent>
              </Card>
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Quick Actions</CardTitle>
                  <CardDescription>Common administrative tasks</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Button
                    variant="outline"
                    className="w-full justify-start"
                    onClick={() => setActiveTab('students')} // ✅ Go to Students tab
                  >
                    <UserPlus className="w-4 h-4 mr-2" /> Add New Student
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full justify-start"
                    onClick={handleExportArchive}
                  >
                    <Download className="w-4 h-4 mr-2" /> Export Attendance Archive
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full justify-start"
                    onClick={handleBackupDatabase}
                  >
                    <Database className="w-4 h-4 mr-2" /> Create Database Backup
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full justify-start"
                    onClick={() => setActiveTab('logs')} // ✅ Go to Logs tab
                  >
                    <Eye className="w-4 h-4 mr-2" /> View System Logs
                  </Button>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Students Tab */}
          <TabsContent value="students">
            <StudentManagement />
          </TabsContent>

          {/* Reports Tab */}
          <TabsContent value="reports">
            <AttendanceReport />
          </TabsContent>

          {/* System Logs Tab */}
          <TabsContent value="logs">
            <SystemLogs />
          </TabsContent>

          {/* Backup Tab */}
          <TabsContent value="backup" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Database className="w-5 h-5" /> Database Backup
                  </CardTitle>
                  <CardDescription>
                    Create and manage MySQL database backups
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm">Last backup: {stats.lastBackup}</p>
                  <Button onClick={handleBackupDatabase} className="w-full">
                    <Database className="w-4 h-4 mr-2" /> Create Backup Now
                  </Button>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="w-5 h-5" /> Excel Archive
                  </CardTitle>
                  <CardDescription>
                    Export historical attendance data to Excel
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Button onClick={handleExportArchive} variant="outline" className="w-full">
                    <Download className="w-4 h-4 mr-2" /> Export Archive
                  </Button>
                </CardContent>
              </Card>
            </div>
            <Alert>
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                It's recommended to create backups regularly and store them in a
                secure location. Schedule automatic backups for better data protection.
              </AlertDescription>
            </Alert>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
