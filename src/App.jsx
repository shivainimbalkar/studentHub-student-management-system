import React from "react";
import { useEffect, useMemo, useState } from 'react';
import {
  GraduationCap, LayoutDashboard, Users, ClipboardCheck, Search,
  Plus, Pencil, Trash2, X, Menu, BookOpen, TrendingUp, Mail,
  CalendarDays, CheckCircle2, AlertCircle
} from 'lucide-react';

const initialStudents = [
  { id: 1, name: 'Aarav Patil', roll: 'CE001', course: 'Computer Engineering', year: 'Second Year', email: 'aarav@example.com', attendance: 92, marks: 86 },
  { id: 2, name: 'Ananya Sharma', roll: 'CE002', course: 'Computer Engineering', year: 'Second Year', email: 'ananya@example.com', attendance: 88, marks: 91 },
  { id: 3, name: 'Rohan Deshmukh', roll: 'IT003', course: 'Information Technology', year: 'Third Year', email: 'rohan@example.com', attendance: 76, marks: 72 },
  { id: 4, name: 'Sara Khan', roll: 'ME004', course: 'Mechanical Engineering', year: 'First Year', email: 'sara@example.com', attendance: 95, marks: 89 },
  { id: 5, name: 'Vihaan Joshi', roll: 'CE005', course: 'Computer Engineering', year: 'First Year', email: 'vihaan@example.com', attendance: 68, marks: 64 }
];

const blankForm = { name: '', roll: '', course: 'Computer Engineering', year: 'First Year', email: '', attendance: 80, marks: 0 };

function App() {
  const [students, setStudents] = useState(() => {
    try {
      const saved = localStorage.getItem('studenthub-students');
      return saved ? JSON.parse(saved) : initialStudents;
    } catch {
      return initialStudents;
    }
  });
  const [query, setQuery] = useState('');
  const [courseFilter, setCourseFilter] = useState('All courses');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(blankForm);
  const [activePage, setActivePage] = useState('Overview');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    localStorage.setItem('studenthub-students', JSON.stringify(students));
  }, [students]);

  const filtered = useMemo(() => students.filter((s) => {
    const term = query.toLowerCase();
    const matchesQuery = [s.name, s.roll, s.email, s.course].some(v => v.toLowerCase().includes(term));
    const matchesCourse = courseFilter === 'All courses' || s.course === courseFilter;
    return matchesQuery && matchesCourse;
  }), [students, query, courseFilter]);

  const averageAttendance = students.length
    ? Math.round(students.reduce((sum, s) => sum + Number(s.attendance), 0) / students.length)
    : 0;
  const averageMarks = students.length
    ? Math.round(students.reduce((sum, s) => sum + Number(s.marks), 0) / students.length)
    : 0;

  function openAdd() {
    setEditingId(null);
    setForm(blankForm);
    setShowForm(true);
  }

  function openEdit(student) {
    setEditingId(student.id);
    setForm({ ...student });
    setShowForm(true);
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (!form.name.trim() || !form.roll.trim() || !form.email.trim()) {
      setNotice('Please fill in the student name, roll number and email.');
      return;
    }
    const duplicate = students.some(s => s.roll.toLowerCase() === form.roll.trim().toLowerCase() && s.id !== editingId);
    if (duplicate) {
      setNotice('That roll number is already in use. Please enter a unique roll number.');
      return;
    }
    if (editingId !== null) {
      setStudents(current => current.map(s => s.id === editingId ? { ...form, id: editingId, name: form.name.trim(), roll: form.roll.trim().toUpperCase() } : s));
      setNotice('Student details updated successfully.');
    } else {
      setStudents(current => [{ ...form, id: Date.now(), name: form.name.trim(), roll: form.roll.trim().toUpperCase() }, ...current]);
      setNotice('New student added successfully.');
    }
    setShowForm(false);
    setForm(blankForm);
    setEditingId(null);
  }

  function deleteStudent(id) {
    const student = students.find(s => s.id === id);
    if (window.confirm(`Delete ${student?.name || 'this student'}?`)) {
      setStudents(current => current.filter(s => s.id !== id));
      setNotice('Student record deleted.');
    }
  }

  const courses = ['All courses', ...new Set(students.map(s => s.course))];

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand"><div className="brand-mark"><GraduationCap size={23} /></div><span>Student<span className="brand-light">Hub</span></span></div>
        <div className="nav-label">WORKSPACE</div>
        <nav>
          <button className={`nav-item ${activePage === 'Overview' ? 'active' : ''}`} onClick={() => setActivePage('Overview')}><LayoutDashboard size={18}/> Overview</button>
          <button className={`nav-item ${activePage === 'Students' ? 'active' : ''}`} onClick={() => setActivePage('Students')}><Users size={18}/> Students</button>
          <button className={`nav-item ${activePage === 'Attendance' ? 'active' : ''}`} onClick={() => setActivePage('Attendance')}><ClipboardCheck size={18}/> Attendance</button>
          <button className={`nav-item ${activePage === 'Performance' ? 'active' : ''}`} onClick={() => setActivePage('Performance')}><TrendingUp size={18}/> Performance</button>
        </nav>
        <div className="sidebar-bottom"><div className="help-card"><div className="help-icon"><BookOpen size={18}/></div><strong>Student records made simple</strong><p>Manage your class from one place.</p></div><div className="profile"><div className="avatar admin">AD</div><div><strong>Admin User</strong><small>Administrator</small></div></div></div>
      </aside>

      <main className="main-content">
        <header className="topbar"><div><div className="eyebrow">ACADEMIC MANAGEMENT</div><h1>{activePage}</h1></div><div className="top-actions"><span className="today"><CalendarDays size={16}/> Student dashboard</span><div className="avatar admin">AD</div></div></header>

        {notice && <div className="notice"><CheckCircle2 size={17}/>{notice}<button onClick={() => setNotice('')} aria-label="Dismiss"><X size={16}/></button></div>}

        {activePage === 'Overview' && <>
          <section className="welcome"><div><p className="welcome-tag">WELCOME BACK</p><h2>Keep your students on track.</h2><p>Here’s a quick look at your student community and academic progress.</p></div><div className="welcome-art"><GraduationCap size={76}/></div></section>
          <section className="stats-grid">
            <StatCard icon={<Users/>} label="Total students" value={students.length} note="Student records" tone="blue"/>
            <StatCard icon={<ClipboardCheck/>} label="Average attendance" value={`${averageAttendance}%`} note="Across all students" tone="green"/>
            <StatCard icon={<TrendingUp/>} label="Average marks" value={`${averageMarks}%`} note="Academic performance" tone="purple"/>
            <StatCard icon={<BookOpen/>} label="Courses" value={new Set(students.map(s => s.course)).size} note="Active programmes" tone="orange"/>
          </section>
        </>}

        <section className="panel">
          <div className="panel-heading"><div><h2>{activePage === 'Attendance' ? 'Attendance overview' : activePage === 'Performance' ? 'Student performance' : 'Student directory'}</h2><p>{activePage === 'Attendance' ? 'Review attendance percentages for each student.' : activePage === 'Performance' ? 'Review marks and academic progress.' : 'Add, search, update and manage student records.'}</p></div><button className="primary-btn" onClick={openAdd}><Plus size={17}/> Add student</button></div>
          <div className="filters"><div className="search-box"><Search size={18}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search name, roll number or email..." /></div><select value={courseFilter} onChange={e => setCourseFilter(e.target.value)} aria-label="Filter by course">{courses.map(c => <option key={c}>{c}</option>)}</select></div>
          <div className="table-wrap"><table><thead><tr><th>STUDENT</th><th>ROLL NUMBER</th><th>COURSE / YEAR</th>{activePage !== 'Performance' && <th>ATTENDANCE</th>}{activePage !== 'Attendance' && <th>MARKS</th>}<th>ACTIONS</th></tr></thead><tbody>
            {filtered.map(student => <tr key={student.id}>
              <td><div className="student-cell"><div className="avatar">{student.name.split(' ').map(n => n[0]).slice(0,2).join('').toUpperCase()}</div><div><strong>{student.name}</strong><small><Mail size={12}/> {student.email}</small></div></div></td>
              <td><span className="roll">{student.roll}</span></td>
              <td><strong className="course-name">{student.course}</strong><small className="year">{student.year}</small></td>
              {activePage !== 'Performance' && <td><div className="metric"><div className="progress"><span style={{width: `${student.attendance}%`}}/></div><strong className={student.attendance < 75 ? 'low' : ''}>{student.attendance}%</strong></div></td>}
              {activePage !== 'Attendance' && <td><span className={`mark-pill ${student.marks >= 80 ? 'high' : student.marks < 50 ? 'low-bg' : ''}`}>{student.marks}%</span></td>}
              <td><div className="row-actions"><button className="icon-btn" title="Edit student" onClick={() => openEdit(student)}><Pencil size={16}/></button><button className="icon-btn danger" title="Delete student" onClick={() => deleteStudent(student.id)}><Trash2 size={16}/></button></div></td>
            </tr>)}
            {filtered.length === 0 && <tr><td colSpan="6" className="empty"><Users size={28}/><strong>No students found</strong><span>Try another search or add a new student.</span></td></tr>}
          </tbody></table></div>
          <div className="table-footer">Showing <strong>{filtered.length}</strong> of <strong>{students.length}</strong> students <span>Changes are saved automatically on this device.</span></div>
        </section>
        <footer>© 2026 StudentHub <span>Built for better student management.</span></footer>
      </main>

      {showForm && <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) setShowForm(false); }}><div className="modal"><div className="modal-head"><div><p className="eyebrow">STUDENT RECORD</p><h2>{editingId ? 'Edit student' : 'Add a student'}</h2></div><button className="icon-btn" onClick={() => setShowForm(false)}><X/></button></div><form onSubmit={handleSubmit}><div className="form-grid">
        <label>Full name<input required value={form.name} onChange={e => setForm({...form, name:e.target.value})} placeholder="e.g. Priya Patil"/></label>
        <label>Roll number<input required value={form.roll} onChange={e => setForm({...form, roll:e.target.value})} placeholder="e.g. CE006"/></label>
        <label>Email address<input required type="email" value={form.email} onChange={e => setForm({...form, email:e.target.value})} placeholder="student@example.com"/></label>
        <label>Course<select value={form.course} onChange={e => setForm({...form, course:e.target.value})}><option>Computer Engineering</option><option>Information Technology</option><option>Mechanical Engineering</option><option>Civil Engineering</option><option>Electrical Engineering</option></select></label>
        <label>Academic year<select value={form.year} onChange={e => setForm({...form, year:e.target.value})}><option>First Year</option><option>Second Year</option><option>Third Year</option><option>Fourth Year</option></select></label>
        <label>Attendance (%)<input type="number" min="0" max="100" value={form.attendance} onChange={e => setForm({...form, attendance:Number(e.target.value)})}/></label>
        <label>Marks (%)<input type="number" min="0" max="100" value={form.marks} onChange={e => setForm({...form, marks:Number(e.target.value)})}/></label>
      </div><div className="modal-actions"><button type="button" className="secondary-btn" onClick={() => setShowForm(false)}>Cancel</button><button type="submit" className="primary-btn">{editingId ? 'Save changes' : 'Add student'}</button></div></form></div></div>}
    </div>
  );
}

function StatCard({icon, label, value, note, tone}) {
  return <div className="stat-card"><div className={`stat-icon ${tone}`}>{icon}</div><p>{label}</p><strong>{value}</strong><small>{note}</small></div>;
}

export default App;
