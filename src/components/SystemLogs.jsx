import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { FileText, Download, AlertTriangle, CheckCircle, XCircle, Info, Clock } from 'lucide-react';

export function SystemLogs() {
  const [logs, setLogs] = useState([]);
  const [selectedLevel, setSelectedLevel] = useState('all');
  const [selectedCategory, setSelectedCategory] = useState('all');

 const fetchLogs = async () => {
  try {
    const res = await fetch('http://127.0.0.1:5000/system-logs', {
      headers: { 'Role': 'admin' } // ✅ Add role here
    });
    const data = await res.json();

    if (!data.logs) {
      console.error("No logs in response:", data);
      return; // avoid map on undefined
    }

    setLogs(data.logs.map(log => ({ ...log, timestamp: new Date(log.log_time) })));
  } catch (err) {
    console.error('Failed to fetch logs:', err);
    alert('Failed to load system logs.');
  }
};
  useEffect(() => {
    fetchLogs();
  }, []);

  const filteredLogs = logs.filter(log => {
    const levelMatch = selectedLevel === 'all' || log.log_type.toLowerCase() === selectedLevel;
    const categoryMatch = selectedCategory === 'all' || log.category === selectedCategory;
    return levelMatch && categoryMatch;
  });

  const getLevelIcon = (level) => {
    switch (level) {
      case 'success': return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'warning': return <AlertTriangle className="w-4 h-4 text-yellow-500" />;
      case 'error': return <XCircle className="w-4 h-4 text-red-500" />;
      case 'info': return <Info className="w-4 h-4 text-blue-500" />;
      default: return null;
    }
  };

  const handleExportLogs = async () => {
    try {
      const res = await fetch('http://127.0.0.1:5000/export-logs');
      const blob = await res.blob();
      const timestamp = new Date().toISOString().split('T')[0];
      const link = document.createElement('a');
      link.href = window.URL.createObjectURL(blob);
      link.download = `system_logs_${timestamp}.txt`;
      link.click();
    } catch (err) {
      console.error(err);
      alert('Failed to export logs.');
    }
  };
  
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex justify-between items-center">
          <div>
            <CardTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5" /> System Logs
            </CardTitle>
            <CardDescription>View system activities, errors, and performance metrics</CardDescription>
          </div>
          <Button onClick={handleExportLogs}>
            <Download className="w-4 h-4 mr-2" /> Export Logs
          </Button>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 mb-4">
            <Select value={selectedLevel} onValueChange={setSelectedLevel}>
              <SelectTrigger><SelectValue placeholder="Filter by level" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Levels</SelectItem>
                <SelectItem value="info">Info</SelectItem>
                <SelectItem value="success">Success</SelectItem>
                <SelectItem value="warning">Warning</SelectItem>
                <SelectItem value="error">Error</SelectItem>
              </SelectContent>
            </Select>
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger><SelectValue placeholder="Filter by category" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                <SelectItem value="upload">Upload</SelectItem>
                <SelectItem value="recognition">Recognition</SelectItem>
                <SelectItem value="database">Database</SelectItem>
                <SelectItem value="system">System</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="border rounded-md">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Time</TableHead>
                  <TableHead>Level</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Message</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredLogs.map(log => (
                  <TableRow key={log.log_id}>
                    <TableCell>
                      <div className="flex items-center gap-2 text-sm">
                        <Clock className="w-3 h-3 text-muted-foreground" />
                        <div>
                          <div>{log.timestamp.toLocaleDateString()}</div>
                          <div className="text-muted-foreground">{log.timestamp.toLocaleTimeString()}</div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>{getLevelIcon(log.log_type)}</TableCell>
                    <TableCell>{log.log_type}</TableCell>
                    <TableCell>{log.message}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          {filteredLogs.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">No logs found matching filters.</div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
