import { useState, useEffect } from "react";
import { apiRequest } from "../api";
import { useToast } from "../context/ToastContext";
import { ConfirmationModal } from "../components/ConfirmationModal";

// 🔐 Tipagem
type Task = {
  id: number;
  title: string;
  description: string;
  status: "Pendente" | "Em progresso" | "Concluída";
  client_id: number;
  user_id: number;
};

type Client = {
  id: number;
  name: string;
};

export default function Tarefas(): JSX.Element {
  const { showToast } = useToast();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const [confirmConfig, setConfirmConfig] = useState<{
    isOpen: boolean;
    message: string;
    onConfirm: () => void;
  }>({
    isOpen: false,
    message: "",
    onConfirm: () => {},
  });

  useEffect(() => {
    fetchTasks();
    fetchClients();
  }, []);

  async function fetchTasks() {
    try {
      const response = await apiRequest("/tasks");
      const data = await response.json();
      setTasks(data.data || data);
    } catch (err) {
      console.error("Erro ao carregar tarefas:", err);
    } finally {
      setLoading(false);
    }
  }

  async function fetchClients() {
    try {
      const response = await apiRequest("/clients");
      const data = await response.json();
      setClients(data.data || data);
    } catch (err) {
      console.error("Erro ao carregar clientes:", err);
    }
  }

  // 🔹 ADD TASK
  const [isAdding, setIsAdding] = useState(false);
  const [newTask, setNewTask] = useState<Partial<Task>>({
    title: "",
    description: "",
    status: "Pendente",
    client_id: undefined,
  });

  // 🔹 DELETE
  async function handleDelete(id: number) {
    setConfirmConfig({
      isOpen: true,
      message: "Tem certeza que deseja excluir esta tarefa?",
      onConfirm: async () => {
        setConfirmConfig({ isOpen: false, message: "", onConfirm: () => {} });
        try {
          const response = await apiRequest(`/tasks/${id}`, { method: "DELETE" });
          if (response.ok) {
            setTasks(tasks.filter((t) => t.id !== id));
            showToast("Tarefa excluída com sucesso!", "success");
          } else {
            showToast("Erro ao excluir tarefa.", "error");
          }
        } catch (err) {
          showToast("Erro de conexão ao excluir tarefa.", "error");
        }
      },
    });
  }

  // 🔹 VIEW
  function handleView(task: Task) {
    showToast(`Tarefa: ${task.title} - ${task.status}`, "info");
  }

  // 🔹 EDIT
  function handleEdit(task: Task) {
    setSelectedTask(task);
    setIsEditing(true);
  }

  async function handleSaveEdit() {
    if (!selectedTask) return;

    if (!selectedTask.title || !selectedTask.client_id) {
      showToast("Por favor, preencha os campos obrigatórios: Título e Cliente.", "warning");
      return;
    }

    setIsSaving(true);
    try {
      const response = await apiRequest(`/tasks/${selectedTask.id}`, {
        method: "PUT",
        body: JSON.stringify(selectedTask),
      });
      if (response.ok) {
        setTasks(tasks.map((t) => (t.id === selectedTask.id ? selectedTask : t)));
        setSelectedTask(null);
        setIsEditing(false);
        showToast("Tarefa atualizada com sucesso!", "success");
      } else {
        showToast("Erro ao atualizar tarefa.", "error");
      }
    } catch (err) {
      showToast("Erro de conexão ao atualizar tarefa.", "error");
    } finally {
      setIsSaving(false);
    }
  }

  // 🔹 ADD SAVE
  async function handleSaveNew() {
    if (!newTask.title || !newTask.client_id) {
      showToast("Por favor, preencha os campos obrigatórios: Título e Cliente.", "warning");
      return;
    }

    setIsSaving(true);
    try {
      const user = JSON.parse(localStorage.getItem("user") || "{}");
      const payload = {
        ...newTask,
        user_id: user.id,
      };

      const response = await apiRequest("/tasks", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      if (response.ok) {
        const data = await response.json();
        setTasks([...tasks, data.data || data]);
        setNewTask({ title: "", description: "", status: "Pendente", client_id: undefined });
        setIsAdding(false);
        showToast("Tarefa adicionada com sucesso!", "success");
      } else {
        showToast("Erro ao salvar nova tarefa.", "error");
      }
    } catch (err) {
      showToast("Erro de conexão ao salvar nova tarefa.", "error");
    } finally {
      setIsSaving(false);
    }
  }

  if (loading) return <div className="loading">Carregando tarefas...</div>;

  const filteredTasks = tasks.filter((t) =>
    t.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.description?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="tasks-page">
      <h1 className="tasks-title">Tarefas</h1>

      {/* BOTÃO ADD */}
      <button className="btn-add" onClick={() => setIsAdding(true)}>
        + Adicionar Tarefa
      </button>

      {/* CARDS */}
      <div className="tasks-cards">
        <div className="task-card">
          <h3>Total de Tarefas</h3>
          <p>{tasks.length}</p>
        </div>

        <div className="task-card">
          <h3>Concluídas</h3>
          <p>{tasks.filter((t) => t.status === "Concluído" || t.status === "Concluída").length}</p>
        </div>

        <div className="task-card">
          <h3>Em progresso</h3>
          <p>{tasks.filter((t) => t.status === "Em Andamento" || t.status === "Em progresso").length}</p>
        </div>

        <div className="task-card">
          <h3>Pendentes</h3>
          <p>{tasks.filter((t) => t.status === "Pendente").length}</p>
        </div>
      </div>

      {/* TABELA */}
      <div className="tasks-table-container">
        <h2>Lista de Tarefas</h2>

        <input
          className="search-input"
          placeholder="Pesquisar tarefa ou descrição..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />

        <table className="tasks-table">
          <thead>
            <tr>
              <th>Título</th>
              <th>Descrição</th>
              <th>Status</th>
              <th>Ações</th>
            </tr>
          </thead>

          <tbody>
            {tasks.map((t, i) => (
              <tr key={t.id || i}>
                <td>{t.title || t.titulo}</td>
                <td>{t.description || t.descricao}</td>
                <td>{t.status}</td>
                <td>
                  <button className="btn-view" onClick={() => handleView(t)}>
                    Ver
                  </button>

                  <button className="btn-edit" onClick={() => handleEdit(t)}>
                    Editar
                  </button>

                  <button className="btn-delete" onClick={() => handleDelete(t.id!)}>
                    Excluir
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* 🔹 MODAL CONFIRMAÇÃO */}
      <ConfirmationModal
        isOpen={confirmConfig.isOpen}
        message={confirmConfig.message}
        onConfirm={confirmConfig.onConfirm}
        onCancel={() => setConfirmConfig({ ...confirmConfig, isOpen: false })}
      />

      {/* 🔹 MODAL EDITAR */}
      {isEditing && selectedTask && (
        <div className="modal">
          <div className="modal-content">
            <h2>Editar Tarefa</h2>

            <input
              value={selectedTask.title || selectedTask.titulo || ""}
              onChange={(e) =>
                setSelectedTask({ ...selectedTask, title: e.target.value })
              }
            />

            <input
              value={selectedTask.description || selectedTask.descricao || ""}
              onChange={(e) =>
                setSelectedTask({
                  ...selectedTask,
                  description: e.target.value,
                })
              }
            />

            <select
              value={selectedTask.status}
              onChange={(e) =>
                setSelectedTask({
                  ...selectedTask,
                  status: e.target.value as Task["status"],
                })
              }
            >
              <option value="Pendente">Pendente</option>
              <option value="Em Andamento">Em Andamento</option>
              <option value="Concluído">Concluído</option>
              <option value="Cancelado">Cancelado</option>
            </select>

            <button onClick={handleSaveEdit} disabled={isSaving}>
              {isSaving ? "Salvando..." : "Salvar"}
            </button>
            <button onClick={() => setIsEditing(false)} disabled={isSaving}>Cancelar</button>
          </div>
        </div>
      )}

      {/* 🔹 MODAL ADD */}
      {isAdding && (
        <div className="modal">
          <div className="modal-content">
            <h2>Adicionar Tarefa</h2>
            <div className="modal-body">
              <select
                value={newTask.client_id || ""}
                onChange={(e) =>
                  setNewTask({ ...newTask, client_id: parseInt(e.target.value) })
                }
              >
                <option value="">Selecione um Cliente</option>
                {clients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name || c.nome}
                  </option>
                ))}
              </select>

              <input
                placeholder="Título"
                value={newTask.title || ""}
                onChange={(e) =>
                  setNewTask({ ...newTask, title: e.target.value })
                }
              />
              <input
                placeholder="Descrição"
                value={newTask.description || ""}
                onChange={(e) =>
                  setNewTask({ ...newTask, description: e.target.value })
                }
              />
              <select
                value={newTask.status || "Pendente"}
                onChange={(e) =>
                  setNewTask({ ...newTask, status: e.target.value as Task["status"] })
                }
              >
                <option value="Pendente">Pendente</option>
                <option value="Em Andamento">Em Andamento</option>
                <option value="Concluído">Concluído</option>
                <option value="Cancelado">Cancelado</option>
              </select>
              <button onClick={handleSaveNew} disabled={isSaving}>
                {isSaving ? "Salvando..." : "Salvar"}
              </button>
              <button onClick={() => setIsAdding(false)} disabled={isSaving}>Cancelar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
