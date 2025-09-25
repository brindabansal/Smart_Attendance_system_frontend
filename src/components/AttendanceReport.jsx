import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Calendar } from './ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell
} from 'recharts';
import { CalendarIcon, Download, TrendingUp, Users, Clock, BarChart3 } from 'lucide-react';
import { format } from 'date-fns';

export function AttendanceReport() {
  const [selectedClass, setSelectedClass] = useState('all');
  const [selectedDate, setSelectedDate] = useState();
  const [attendanceData, setAttendanceData] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchAttendanceData = async () => {
    setLoading(true);
    try {
      const res = await fetch('http://127.0.0.1:5000/attendance-report', { headers: { Role: 'admin' } });
      const data = await res.json();
      setAttendanceData(data.attendance || []);
    } catch (err) {
      console.error('Failed to fetch attendance data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAttendanceData(); }, []);

  const filteredData = attendanceData.filter(item => {
    const classMatch = selectedClass === 'all' || item.class === selectedClass;
    const dateMatch = !selectedDate || item.date === format(selectedDate, 'yyyy-MM-dd');
    return classMatch && dateMatch;
  });

  const totalPresent = filteredData.reduce((sum, item) => sum + item.present, 0);
  const totalAbsent = filteredData.reduce((sum, item) => sum + item.absent, 0);
  const overallPercentage = totalPresent + totalAbsent > 0 ? 
    Math.round((totalPresent / (totalPresent + totalAbsent)) * 100) : 0;

  const chartData = filteredData.map(item => ({ name: item.class, present: item.present, absent: item.absent }));
  const pieData = [
    { name: 'Present', value: totalPresent, color: '#22c55e' },
    { name: 'Absent', value: totalAbsent, color: '#ef4444' },
  ];

  const handleExportReport = async () => {
    try {
      const timestamp = new Date().toISOString().split('T')[0];
      const classFilter = selectedClass === 'all' ? 'all_classes' : selectedClass;
      const filename = `attendance_report_${classFilter}_${timestamp}.xlsx`;
      const res = await fetch(`http://127.0.0.1:5000/export-attendance`, {
        method: 'GET',
        headers: { 'Role': 'admin' }
      });
      const blob = await res.blob();
      const link = document.createElement('a');
      link.href = window.URL.createObjectURL(blob);
      link.download = filename;
      link.click();
    } catch (err) {
      console.error('Export failed:', err);
      alert('Failed to export report');
    }
  };

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex justify-between pb-2">
            <CardTitle className="text-sm">Total Present</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl text-green-600">{totalPresent}</div>
            <p className="text-xs text-muted-foreground">Students attended</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex justify-between pb-2">
            <CardTitle className="text-sm">Total Absent</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl text-red-600">{totalAbsent}</div>
            <p className="text-xs text-muted-foreground">Students absent</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex justify-between pb-2">
            <CardTitle className="text-sm">Attendance Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl">{overallPercentage}%</div>
            <p className="text-xs text-muted-foreground">Overall percentage</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex justify-between pb-2">
            <CardTitle className="text-sm">Classes</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl">{[...new Set(attendanceData.map(a => a.class))].length}</div>
            <p className="text-xs text-muted-foreground">Active classes</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Attendance by Class</CardTitle>
            <CardDescription>Present vs Absent students</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="present" fill="#22c55e" name="Present" />
                <Bar dataKey="absent" fill="#ef4444" name="Absent" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Overall Distribution</CardTitle>
            <CardDescription>Total attendance breakdown</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={5} dataKey="value">
                  {pieData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex justify-center gap-4 mt-4">
              <div className="flex items-center gap-2"><div className="w-3 h-3 bg-green-500 rounded-full"></div><span className="text-sm">Present ({totalPresent})</span></div>
              <div className="flex items-center gap-2"><div className="w-3 h-3 bg-red-500 rounded-full"></div><span className="text-sm">Absent ({totalAbsent})</span></div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Table */}
      <Card>
        <CardHeader className="flex justify-between items-center">
          <div>
            <CardTitle>Detailed Attendance Report</CardTitle>
            <CardDescription>Filter and export attendance data</CardDescription>
          </div>
          <Button onClick={handleExportReport}><Download className="w-4 h-4 mr-2" />Export Report</Button>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Filters */}
          <div className="flex gap-4 mb-4">
            <Select value={selectedClass} onValueChange={setSelectedClass}>
              <SelectTrigger><SelectValue placeholder="Filter by class" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Classes</SelectItem>
                {[...new Set(attendanceData.map(a => a.class))].map(cls => <SelectItem key={cls} value={cls}>{cls}</SelectItem>)}
              </SelectContent>
            </Select>
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className="w-full justify-start">
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {selectedDate ? format(selectedDate, 'PPP') : 'Select date'}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0">
                <Calendar mode="single" selected={selectedDate} onSelect={setSelectedDate} initialFocus />
              </PopoverContent>
            </Popover>
            <Button variant="outline" onClick={() => { setSelectedClass('all'); setSelectedDate(undefined); }}>Clear Filters</Button>
          </div>

          <div className="border rounded-md">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Class</TableHead>
                  <TableHead>Present</TableHead>
                  <TableHead>Absent</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Percentage</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow><TableCell colSpan={6} className="text-center">Loading...</TableCell></TableRow>
                ) : filteredData.length === 0 ? (
                  <TableRow><TableCell colSpan={6} className="text-center">No attendance data found.</TableCell></TableRow>
                ) : filteredData.map((item, index) => (
                  <TableRow key={index}>
                    <TableCell>{new Date(item.date).toLocaleDateString()}</TableCell>
                    <TableCell><Badge variant="outline">{item.class}</Badge></TableCell>
                    <TableCell className="text-green-600">{item.present}</TableCell>
                    <TableCell className="text-red-600">{item.absent}</TableCell>
                    <TableCell>{item.total}</TableCell>
                    <TableCell>
                      <Badge className={
                        item.percentage >= 90 ? 'bg-green-100 text-green-800' :
                        item.percentage >= 80 ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
                      }>{item.percentage}%</Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
