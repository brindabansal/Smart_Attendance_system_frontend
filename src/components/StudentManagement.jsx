import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Badge } from './ui/badge';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { UserPlus, Search, Edit, Trash2, Upload, AlertTriangle, CheckCircle } from 'lucide-react';
import { Alert } from './ui/alert';

export function StudentManagement() {
  const [students, setStudents] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [newStudent, setNewStudent] = useState({
    name: '',
    roll_no: '',
    branch: '',
    section: '',
    year: '',
    passout_year: '',
    photo:null
  });

  // Fetch students from backend
  const fetchStudents = async () => {
    try {
      const res = await fetch('http://127.0.0.1:5000/students', { headers: { Role: 'admin' } });
      const data = await res.json();
      setStudents(data.students || []);
    } catch (err) {
      console.error('Failed to fetch students:', err);
      alert('Failed to load students');
    }
  };

  useEffect(() => { fetchStudents(); }, []);

  const filteredStudents = students.filter(student =>
    student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.roll_no.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.section.toLowerCase().includes(searchTerm.toLowerCase())
  );

const handleAddStudent = async () => {
  try {
    let res;
    if (newStudent.photo) {
      const formData = new FormData();
      for (const key in newStudent) {
        if (newStudent[key] !== '') formData.append(key, newStudent[key]);
      }

      res = await fetch('http://127.0.0.1:5000/add-student', {
        method: 'POST',
        headers: { Role: 'admin' }, // no Content-Type here
        body: formData
      });
    } else {
      res = await fetch('http://127.0.0.1:5000/add-student', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Role: 'admin' },
        body: JSON.stringify(newStudent)
      });
    }

    const addedStudent = await res.json();
    if (res.ok) {
      setStudents(prev => [...prev, addedStudent]);
      setIsAddDialogOpen(false);
      setNewStudent({
        name: '',
        roll_no: '',
        branch: '',
        section: '',
        year: '',
        passout_year: '',
        photo: null
      });
    } else {
      alert(addedStudent.error || 'Failed to add student');
    }
  } catch (err) {
    console.error('Failed to add student:', err);
    alert('Failed to add student.');
  }
};


const handleDeleteStudent = async (roll_no) => {
  console.log("Deleting roll_no:", roll_no);
  if (!confirm("Are you sure?")) return;
  try {
    const res = await fetch(`http://127.0.0.1:5000/delete-student/${roll_no}`, {
      method: "DELETE",
      headers: { "Role": "admin" },
    });
    const data = await res.json();
    if (res.ok) {
      setStudents((prev) => prev.filter((s) => s.roll_no !== roll_no));
    } else {
      alert(data.error || "Delete failed");
    }
  } catch (err) {
    console.error(err);
  }
};





function handleEditStudent(student) {
  const newName = prompt("Enter new name", student.name);
  const newBranch = prompt("Enter new branch", student.branch);
  const newSection = prompt("Enter new section", student.section);
  const newYear = prompt("Enter new year", student.year);
  const newPassoutYear = prompt("Enter new passout year", student.passout_year);

  if (!newName) return;

  fetch(`http://127.0.0.1:5000/students/${student.roll_no}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: newName,
      branch: newBranch,
      section: newSection,
      year: newYear,
      passout_year: newPassoutYear,
    }),
  })
    .then((res) => res.json())
    .then((data) => {
      if (data.error) {
        alert("Error: " + data.error);
      } else {
        alert("Student updated successfully!");
        setStudents((prev) =>
          prev.map((s) =>
            s.roll_no === student.roll_no
              ? {
                  ...s,
                  name: newName,
                  branch: newBranch,
                  section: newSection,
                  year: newYear,
                  passout_year: newPassoutYear,
                }
              : s
          )
        );
      }
    })
    .catch((err) => {
      console.error(err);
      alert("Update failed");
    });
}




  const handleRebuildEncodings = async () => {
    try {
      await fetch('http://127.0.0.1:5000/rebuild-encodings', { method: 'POST', headers: { 'Role': 'admin' } });
      alert('Face encodings rebuild initiated. This may take several minutes.');
    } catch (err) {
      console.error('Failed to rebuild encodings:', err);
      alert('Failed to rebuild encodings.');
    }
  };

  const getEncodingStatusBadge = (status) => {
    switch (status) {
      case 'uploaded': return <Badge className="bg-green-100 text-green-800"><CheckCircle className="w-3 h-3 mr-1" />Ready</Badge>;
      case 'pending': return <Badge className="bg-yellow-100 text-yellow-800">Pending</Badge>;
      case 'error': return <Badge className="bg-red-100 text-red-800"><AlertTriangle className="w-3 h-3 mr-1" />Error</Badge>;
      default: return <Badge>Unknown</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex justify-between items-start">
            <div>
              <CardTitle className="flex items-center gap-2"><UserPlus className="w-5 h-5" /> Student Management</CardTitle>
              <CardDescription>Add, edit, and manage student profiles and face encodings</CardDescription>
            </div>
            <div className="flex gap-2">
              <Button onClick={handleRebuildEncodings} variant="outline"><Upload className="w-4 h-4 mr-2" />Rebuild Encodings</Button>
              <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                <DialogTrigger asChild>
                  <button className="btn-class flex items-center gap-2 px-4 py-2 border rounded-md bg-blue-500 text-white hover:bg-blue-600">
                    <UserPlus className="w-4 h-4 mr-2" />
                    Add Student
                  </button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Add New Student</DialogTitle>
                    <div>Enter student information for face recognition.</div>
                  </DialogHeader>
                  <div className="grid gap-4 py-4">
                    {['name', 'roll_no', 'branch', 'section', 'year', 'passout_year'].map(field => (
                      <div className="grid gap-2" key={field}>
                        <Label htmlFor={field}>
                          {field.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                        </Label>
                        <Input
                          id={field}
                          type={field.includes('year') ? 'number' : 'text'}
                          value={newStudent[field]}
                          onChange={(e)=>setNewStudent({...newStudent, [field]: e.target.value})}
                        />
                      </div>
                    ))}
                    {/* --- ADD PHOTO FIELD HERE --- */}
  <div className="grid gap-2">
    <Label htmlFor="photo">Student Photo</Label>
    <Input
      id="photo"
      type="file"
      accept="image/*"
      onChange={(e) =>
        setNewStudent({ ...newStudent, photo: e.target.files[0] })
      }
    />
  </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={()=>setIsAddDialogOpen(false)}>Cancel</Button>
                    <Button onClick={handleAddStudent}>Add Student</Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="flex items-center gap-2">
            <Search className="w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search students by name, roll no, or section..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="max-w-sm"
            />
          </div>

          <div className="border rounded-md">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Roll No</TableHead>
                  <TableHead>Branch</TableHead>
                  <TableHead>Section</TableHead>
                  <TableHead>Year</TableHead>
                  <TableHead>Passout Year</TableHead>
                  <TableHead>Face Encoding</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredStudents.map(student => (
                  <TableRow key={student.roll_no}>
                    <TableCell>{student.name}</TableCell>
                    <TableCell>{student.roll_no}</TableCell>
                    <TableCell>{student.branch}</TableCell>
                    <TableCell>{student.section}</TableCell>
                    <TableCell>{student.year}</TableCell>
                    <TableCell>{student.passout_year}</TableCell>
                    <TableCell>{getEncodingStatusBadge(student.encoding_status)}</TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button variant="ghost" size="sm" onClick={() => handleEditStudent(student)}><Edit className="w-4 h-4" /></Button>
                        <Button variant="ghost" size="sm" onClick={() => handleDeleteStudent(student.roll_no || student.rollNo)}><Trash2 className="w-4 h-4" /></Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {filteredStudents.length === 0 && <div className="text-center py-8 text-muted-foreground">No students found matching your search criteria.</div>}
        </CardContent>
      </Card>

      <Alert>
        <AlertTriangle className="h-4 w-4" />
        <div className="text-sm text-muted-foreground">
          Face encodings must be rebuilt after adding or editing student photos. This process may take several minutes depending on the number of students.
        </div>
      </Alert>
    </div>
  );
}
