"use client";

import { useEffect, useMemo, useState } from "react";
import { Alert, Badge, Button, CalendarBox, Card, Input, Pagination, Select, Spinner } from "@/components/ui/shadcn";

type Project = { id: number; name: string; description: string; status: string; members: string; progress: number };
type Member = { userId: number; role: string; name: string; email: string; position: string; birthdate: string; phone: string; projectId: number; isActive: boolean };
type Task = { id: number; description: string; projectId: number; status: string; priority: string; userId: number; dateline: string };

const initialProjects: Project[] = [
  { id: 1, name: "E-commerce Platform", description: "Tienda online con Next.js", status: "En progreso", members: "Maria, Juan", progress: 65 },
  { id: 2, name: "Dashboard Analytics", description: "Panel de metricas internas", status: "Planificado", members: "Ana", progress: 20 },
];

const initialMembers: Member[] = [
  { userId: 1, role: "admin", name: "Maria Garcia", email: "maria@example.com", position: "Frontend", birthdate: "1998-04-12", phone: "999111222", projectId: 1, isActive: true },
  { userId: 2, role: "member", name: "Juan Perez", email: "juan@example.com", position: "Backend", birthdate: "1997-08-20", phone: "999333444", projectId: 1, isActive: true },
];

const initialTasks: Task[] = [
  { id: 1, description: "Implementar autenticacion", projectId: 1, status: "En progreso", priority: "Alta", userId: 1, dateline: "2026-06-08" },
  { id: 2, description: "Disenar tabla de tareas", projectId: 2, status: "Pendiente", priority: "Media", userId: 2, dateline: "2026-06-10" },
  { id: 3, description: "Configurar validaciones", projectId: 1, status: "Completado", priority: "Baja", userId: 1, dateline: "2026-06-12" },
];

const STORAGE_KEY = "project-dashboard-state";

const initialSettings = {
  company: "Project Studio",
  notifications: "Activadas",
  theme: "Verde esmeralda",
};

type StoredDashboard = {
  projects: Project[];
  members: Member[];
  tasks: Task[];
  settings: typeof initialSettings;
};

function readStoredDashboard(): StoredDashboard {
  if (typeof window === "undefined") {
    return {
      projects: initialProjects,
      members: initialMembers,
      tasks: initialTasks,
      settings: initialSettings,
    };
  }

  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (!saved) {
      return {
        projects: initialProjects,
        members: initialMembers,
        tasks: initialTasks,
        settings: initialSettings,
      };
    }

    const parsed = JSON.parse(saved) as Partial<StoredDashboard>;
    return {
      projects: Array.isArray(parsed.projects) ? parsed.projects : initialProjects,
      members: Array.isArray(parsed.members) ? parsed.members : initialMembers,
      tasks: Array.isArray(parsed.tasks) ? parsed.tasks : initialTasks,
      settings: parsed.settings ? { ...initialSettings, ...parsed.settings } : initialSettings,
    };
  } catch {
    window.localStorage.removeItem(STORAGE_KEY);
    return {
      projects: initialProjects,
      members: initialMembers,
      tasks: initialTasks,
      settings: initialSettings,
    };
  }
}

export default function DashboardPage() {
  const [tab, setTab] = useState("resumen");
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [projects, setProjects] = useState<Project[]>(initialProjects);
  const [members, setMembers] = useState<Member[]>(initialMembers);
  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const [page, setPage] = useState(1);
  const [settings, setSettings] = useState(initialSettings);
  const [projectForm, setProjectForm] = useState({ name: "", description: "", status: "Planificado", members: "", progress: 0 });
  const [memberForm, setMemberForm] = useState({ name: "", email: "", role: "member", position: "", birthdate: "", phone: "", projectId: 1, isActive: true });
  const [taskForm, setTaskForm] = useState({ description: "", projectId: 1, status: "Pendiente", priority: "Media", userId: 1, dateline: "" });

  useEffect(() => {
    const saved = readStoredDashboard();
    setProjects(saved.projects);
    setMembers(saved.members);
    setTasks(saved.tasks);
    setSettings(saved.settings);
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    const state: StoredDashboard = { projects, members, tasks, settings };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [loaded, projects, members, tasks, settings]);

  const metrics = useMemo(() => ({
    projects: projects.length,
    completed: tasks.filter((task) => task.status === "Completado").length,
    activeMembers: members.filter((member) => member.isActive).length,
    urgent: tasks.filter((task) => task.priority === "Alta").length,
  }), [projects, members, tasks]);

  const totalPages = Math.max(1, Math.ceil(tasks.length / 3));
  const currentPage = Math.min(page, totalPages);
  const pagedTasks = tasks.slice((currentPage - 1) * 3, currentPage * 3);

  const simulate = (message: string) => {
    setLoading(true);
    setAlert("");
    setTimeout(() => {
      setLoading(false);
      setAlert(message);
    }, 700);
  };

  const addProject = (event: React.FormEvent) => {
    event.preventDefault();
    if (!projectForm.name.trim()) return setAlert("Alert: el nombre del proyecto es obligatorio.");
    setProjects([...projects, { ...projectForm, id: Date.now(), progress: Number(projectForm.progress) }]);
    setProjectForm({ name: "", description: "", status: "Planificado", members: "", progress: 0 });
    simulate("Proyecto creado correctamente.");
  };

  const addMember = (event: React.FormEvent) => {
    event.preventDefault();
    if (!memberForm.email.includes("@")) return setAlert("Alert: ingresa un correo valido para el miembro.");
    setMembers([...members, { ...memberForm, userId: Date.now(), projectId: Number(memberForm.projectId) }]);
    setMemberForm({ name: "", email: "", role: "member", position: "", birthdate: "", phone: "", projectId: 1, isActive: true });
    simulate("Miembro agregado correctamente.");
  };

  const addTask = (event: React.FormEvent) => {
    event.preventDefault();
    if (!taskForm.description.trim() || !taskForm.dateline) return setAlert("Alert: la tarea necesita descripcion y fecha limite.");
    setTasks([...tasks, { ...taskForm, id: Date.now(), projectId: Number(taskForm.projectId), userId: Number(taskForm.userId) }]);
    setTaskForm({ description: "", projectId: 1, status: "Pendiente", priority: "Media", userId: 1, dateline: "" });
    simulate("Tarea creada correctamente.");
  };

  const deleteProject = (projectId: number) => {
    setProjects(projects.filter((project) => project.id !== projectId));
    setTasks(tasks.filter((task) => task.projectId !== projectId));
    setMembers(members.map((member) => member.projectId === projectId ? { ...member, projectId: 0 } : member));
    simulate("Proyecto eliminado. Sus tareas fueron removidas y los miembros quedaron sin proyecto.");
  };

  return (
    <main className="min-h-screen bg-emerald-50 px-4 py-8 text-slate-900">
      <div className="mx-auto max-w-7xl space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-4xl font-bold text-emerald-950">Dashboard de Proyectos</h1>
            <p className="text-emerald-800">Gestion de proyectos, equipo, tareas y configuracion.</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {loading && <div className="flex items-center gap-2 rounded-md bg-white px-4 py-2 text-sm"><Spinner /> Procesando...</div>}
          </div>
        </header>

        {alert && <Alert>{alert}</Alert>}

        <nav className="flex flex-wrap gap-2">
          {["resumen", "proyectos", "equipo", "tareas", "configuracion"].map((item) => (
            <Button key={item} variant={tab === item ? "default" : "outline"} onClick={() => setTab(item)}>
              {item[0].toUpperCase() + item.slice(1)}
            </Button>
          ))}
        </nav>

        {tab === "resumen" && (
          <section className="space-y-6">
            <div className="grid gap-4 md:grid-cols-4">
              <Metric label="Proyectos" value={metrics.projects} />
              <Metric label="Tareas completadas" value={metrics.completed} />
              <Metric label="Miembros activos" value={metrics.activeMembers} />
              <Metric label="Prioridad alta" value={metrics.urgent} />
            </div>
            <Card>
              <h2 className="text-xl font-semibold text-emerald-950">Actividad reciente</h2>
              <div className="mt-4 grid gap-3">
                {tasks.slice(-4).map((task) => (
                  <div key={task.id} className="flex items-center justify-between rounded-md border p-3">
                    <span>{task.description}</span>
                    <Badge>{task.status}</Badge>
                  </div>
                ))}
              </div>
            </Card>
          </section>
        )}

        {tab === "proyectos" && (
          <section className="grid gap-4 lg:grid-cols-[360px_1fr]">
            <Card>
              <h2 className="mb-4 text-xl font-semibold">Crear proyecto</h2>
              <form onSubmit={addProject} className="grid gap-3">
                <Input placeholder="Nombre" value={projectForm.name} onChange={(e) => setProjectForm({ ...projectForm, name: e.target.value })} />
                <Input placeholder="Descripcion" value={projectForm.description} onChange={(e) => setProjectForm({ ...projectForm, description: e.target.value })} />
                <Input placeholder="Miembros del equipo" value={projectForm.members} onChange={(e) => setProjectForm({ ...projectForm, members: e.target.value })} />
                <Select value={projectForm.status} onChange={(e) => setProjectForm({ ...projectForm, status: e.target.value })}>
                  <option>Planificado</option><option>En progreso</option><option>Completado</option>
                </Select>
                <Input type="number" min={0} max={100} value={projectForm.progress} onChange={(e) => setProjectForm({ ...projectForm, progress: Number(e.target.value) })} />
                <Button type="submit">Crear proyecto</Button>
              </form>
            </Card>
            <div className="grid gap-4 md:grid-cols-2">
              {projects.map((project) => (
                <Card key={project.id}>
                  <div className="flex items-start justify-between gap-3">
                    <div><h3 className="font-semibold">{project.name}</h3><p className="text-sm text-slate-600">{project.description}</p></div>
                    <Badge>{project.status}</Badge>
                  </div>
                  <p className="mt-3 text-sm">Equipo: {project.members || "Sin asignar"}</p>
                  <div className="mt-3 h-2 rounded-full bg-emerald-100"><div className="h-full rounded-full bg-emerald-700" style={{ width: `${project.progress}%` }} /></div>
                  <div className="mt-4 flex gap-2">
                    <Button variant="ghost" onClick={() => setAlert(`Detalle: ${project.name} tiene ${project.progress}% de avance.`)}>Ver detalles</Button>
                    <Button variant="destructive" onClick={() => deleteProject(project.id)}>Eliminar</Button>
                  </div>
                </Card>
              ))}
            </div>
          </section>
        )}

        {tab === "equipo" && (
          <section className="grid gap-4 lg:grid-cols-[360px_1fr]">
            <Card>
              <h2 className="mb-4 text-xl font-semibold">Gestion de equipo</h2>
              <form onSubmit={addMember} className="grid gap-3">
                <Input placeholder="Nombre" value={memberForm.name} onChange={(e) => setMemberForm({ ...memberForm, name: e.target.value })} />
                <Input placeholder="Email" value={memberForm.email} onChange={(e) => setMemberForm({ ...memberForm, email: e.target.value })} />
                <Input placeholder="Cargo" value={memberForm.position} onChange={(e) => setMemberForm({ ...memberForm, position: e.target.value })} />
                <Input placeholder="Telefono" value={memberForm.phone} onChange={(e) => setMemberForm({ ...memberForm, phone: e.target.value })} />
                <CalendarBox value={memberForm.birthdate} onChange={(birthdate) => setMemberForm({ ...memberForm, birthdate })} />
                <Button type="submit">Agregar miembro</Button>
              </form>
            </Card>
            <Card>
              <div className="grid gap-3">
                {members.map((member) => (
                  <div key={member.userId} className="flex flex-wrap items-center justify-between gap-3 rounded-md border p-3">
                    <div>
                      <p className="font-medium">{member.name}</p>
                      <p className="text-sm text-slate-600">{member.role} - {member.position} - {member.email}</p>
                      <p className="text-xs text-slate-500">userId {member.userId} | proyecto {member.projectId} | {member.birthdate} | {member.phone}</p>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" onClick={() => setMembers(members.map((item) => item.userId === member.userId ? { ...item, isActive: !item.isActive } : item))}>{member.isActive ? "Desactivar" : "Activar"}</Button>
                      <Button
                        variant="destructive"
                        onClick={() => {
                          setMembers(members.filter((item) => item.userId !== member.userId));
                          setTasks(tasks.map((task) => task.userId === member.userId ? { ...task, userId: 0 } : task));
                          simulate("Miembro eliminado y tareas relacionadas quedaron sin usuario asignado.");
                        }}
                      >
                        Eliminar
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </section>
        )}

        {tab === "tareas" && (
          <section className="space-y-4">
            <Card>
              <form onSubmit={addTask} className="grid gap-3 md:grid-cols-6">
                <Input className="md:col-span-2" placeholder="Descripcion" value={taskForm.description} onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })} />
                <Select value={taskForm.projectId} onChange={(e) => setTaskForm({ ...taskForm, projectId: Number(e.target.value) })}>{projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</Select>
                <Select value={taskForm.userId} onChange={(e) => setTaskForm({ ...taskForm, userId: Number(e.target.value) })}>{members.map((m) => <option key={m.userId} value={m.userId}>{m.name}</option>)}</Select>
                <Select value={taskForm.priority} onChange={(e) => setTaskForm({ ...taskForm, priority: e.target.value })}><option>Baja</option><option>Media</option><option>Alta</option></Select>
                <Input type="date" value={taskForm.dateline} onChange={(e) => setTaskForm({ ...taskForm, dateline: e.target.value })} />
                <Button type="submit" className="md:col-span-6">Crear tarea</Button>
              </form>
            </Card>
            <Card>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead><tr className="border-b"><th className="py-3">Descripcion</th><th>Proyecto</th><th>Estado</th><th>Prioridad</th><th>User</th><th>Dateline</th><th></th></tr></thead>
                  <tbody>
                    {pagedTasks.map((task) => (
                      <tr key={task.id} className="border-b last:border-0">
                        <td className="py-3">{task.description}</td>
                        <td>{projects.find((p) => p.id === task.projectId)?.name}</td>
                        <td><Select value={task.status} onChange={(e) => setTasks(tasks.map((item) => item.id === task.id ? { ...item, status: e.target.value } : item))}><option>Pendiente</option><option>En progreso</option><option>Completado</option></Select></td>
                        <td><Badge>{task.priority}</Badge></td><td>{task.userId}</td><td>{task.dateline}</td>
                        <td>
                          <Button
                            variant="destructive"
                            onClick={() => {
                              setTasks(tasks.filter((item) => item.id !== task.id));
                              simulate("Tarea eliminada correctamente.");
                            }}
                          >
                            Eliminar
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="mt-4"><Pagination page={currentPage} totalPages={totalPages} onPage={setPage} /></div>
            </Card>
          </section>
        )}

        {tab === "configuracion" && (
          <Card>
            <h2 className="mb-4 text-xl font-semibold">Configuracion</h2>
            <div className="grid gap-3 md:grid-cols-3">
              <Input value={settings.company} onChange={(e) => setSettings({ ...settings, company: e.target.value })} />
              <Select value={settings.notifications} onChange={(e) => setSettings({ ...settings, notifications: e.target.value })}><option>Activadas</option><option>Desactivadas</option></Select>
              <Input value={settings.theme} onChange={(e) => setSettings({ ...settings, theme: e.target.value })} />
            </div>
            <Button className="mt-4" onClick={() => simulate("Configuracion guardada en memoria.")}>Guardar configuracion</Button>
          </Card>
        )}
      </div>
    </main>
  );
}

function Metric({ label, value }: { label: string; value: number }) {
  return <Card><p className="text-sm text-emerald-700">{label}</p><p className="mt-2 text-3xl font-bold text-emerald-950">{value}</p></Card>;
}
