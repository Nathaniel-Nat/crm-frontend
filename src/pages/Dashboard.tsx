import { useState, useEffect } from "react";
import { apiRequest } from "../api";

// 🔹 Tipos
type Stat = {
  title: string;
  value: number;
};

type Client = {
  id: number;
  name: string;
  email: string;
  company: string;
};

type Task = {
  id: number;
  title: string;
  client: string;
  status: string;
};

export default function Dashboard() {
  const [clients, setClients] = useState<Client[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  async function fetchDashboardData() {
    try {
      const [clientsRes, tasksRes] = await Promise.all([
        apiRequest("/clients"),
        apiRequest("/tasks"),
      ]);

      const clientsData = await clientsRes.json();
      const tasksData = await tasksRes.json();

      setClients(clientsData.data || clientsData);
      setTasks(tasksData.data || tasksData);
    } catch (err) {
      console.error("Erro ao carregar dados do dashboard:", err);
    } finally {
      setLoading(false);
    }
  }

  // 🔹 Cálculos de Estatísticas
  const stats: Stat[] = [
    { title: "Total Clientes", value: clients.length },
    { title: "Total Tarefas", value: tasks.length },
    { title: "Em Progresso", value: tasks.filter(t => t.status === "Em Andamento" || t.status === "Em progresso").length },
    { title: "Completados", value: tasks.filter(t => t.status === "Concluído" || t.status === "Concluída").length },
  ];

  const taskDistribution = [
    { name: "Pendente", value: tasks.filter(t => t.status === "Pendente").length, color: "#facc15" },
    { name: "Em Progresso", value: tasks.filter(t => t.status === "Em Andamento" || t.status === "Em progresso").length, color: "#3b82f6" },
    { name: "Concluída", value: tasks.filter(t => t.status === "Concluído" || t.status === "Concluída").length, color: "#16a34a" },
  ];

  const getConicGradient = () => {
    const total = taskDistribution.reduce((sum, t) => sum + t.value, 0);
    if (total === 0) return "conic-gradient(#eee 0% 100%)";
    let current = 0;

    return `conic-gradient(${taskDistribution
      .map((t) => {
        const start = current;
        const end = current + (t.value / total) * 100;
        current = end;
        return `${t.color} ${start}% ${end}%`;
      })
      .join(", ")})`;
  };

  function StatsCard({ title, value }: Stat) {
    return (
      <div className="card">
        <p>{title}</p>
        <h2>{value}</h2>
      </div>
    );
  }

  if (loading) return <div className="loading">Carregando dashboard...</div>;

  return (
    <div className="dashboard">
      <h1 className="title">Dashboard</h1>

      {/* Cards */}
      <div className="cards">
        {stats.map((stat, index) => (
          <StatsCard key={index} title={stat.title} value={stat.value} />
        ))}
      </div>

      {/* Clientes + Donut */}
      <div className="grid">
        <div className="box">
          <h2>Clientes Recentes</h2>
          <table>
            <thead>
              <tr>
                <th>Nome</th>
                <th>Email</th>
                <th>Empresa</th>
              </tr>
            </thead>
            <tbody>
              {clients.slice(0, 5).map((c, i) => (
                <tr key={c.id || i}>
                  <td>{c.name || c.nome}</td>
                  <td>{c.email}</td>
                  <td>{c.company || c.empresa}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Donut */}
        <div className="box center">
          <h2>Tarefas Distribuídas</h2>

          <div className="donut" style={{ background: getConicGradient() }}>
            <div className="donut-inner">
              {tasks.length}
              <span>Tarefas</span>
            </div>
          </div>

          <div className="legend">
            {taskDistribution.map((t, i) => (
              <div key={i}>
                <span className="color" style={{ background: t.color }}></span>
                {t.name}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tasks */}
      <div className="box">
        <h2>Tarefas recentes</h2>
        <table>
          <thead>
            <tr>
              <th>Tarefa</th>
              <th>Cliente</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {tasks.slice(0, 5).map((t, i) => (
              <tr key={t.id || i}>
                <td>{t.title || t.titulo}</td>
                <td>{t.client?.name || t.client || "N/A"}</td>
                <td>{t.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
