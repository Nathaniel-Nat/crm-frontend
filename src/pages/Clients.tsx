import { useState, useEffect } from "react";
import { apiRequest } from "../api";
import { useToast } from "../context/ToastContext";
import { ConfirmationModal } from "../components/ConfirmationModal";

// 🔐 Tipagem
type Client = {
  id: number;
  name: string;
  email: string;
  company: string;
  phone: string;
  status: string;
  notes: string;
};

export default function Clientes(): JSX.Element {
  const { showToast } = useToast();
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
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
    fetchClients();
  }, []);

  async function fetchClients() {
    try {
      const response = await apiRequest("/clients");
      const data = await response.json();
      setClients(data.data || data);
    } catch (err) {
      console.error("Erro ao carregar clientes:", err);
    } finally {
      setLoading(false);
    }
  }

  // 🔹 ADD CLIENT (POPUP)
  const [isAdding, setIsAdding] = useState(false);
  const [newClient, setNewClient] = useState<Partial<Client>>({
    name: "",
    email: "",
    company: "",
    phone: "",
    status: "ativo",
    notes: "",
  });

  // 🔹 EXCLUIR
  async function handleDelete(id: number) {
    setConfirmConfig({
      isOpen: true,
      message: "Tem certeza que deseja excluir este cliente?",
      onConfirm: async () => {
        setConfirmConfig({ isOpen: false, message: "", onConfirm: () => {} });
        try {
          const response = await apiRequest(`/clients/${id}`, { method: "DELETE" });
          if (response.ok) {
            setClients(clients.filter((c) => c.id !== id));
            showToast("Cliente excluído com sucesso!", "success");
          } else {
            showToast("Erro ao excluir cliente.", "error");
          }
        } catch (err) {
          showToast("Erro de conexão ao excluir cliente.", "error");
        }
      },
    });
  }

  // 🔹 VER
  function handleView(client: Client) {
    showToast(`Cliente: ${client.name} - ${client.company}`, "info");
  }

  // 🔹 EDITAR
  function handleEdit(client: Client) {
    setSelectedClient(client);
    setIsEditing(true);
  }

  async function handleSaveEdit() {
    if (!selectedClient) return;

    if (!selectedClient.name || !selectedClient.email || !selectedClient.company) {
      showToast("Por favor, preencha os campos obrigatórios: Nome, Email e Empresa.", "warning");
      return;
    }

    setIsSaving(true);
    try {
      const response = await apiRequest(`/clients/${selectedClient.id}`, {
        method: "PUT",
        body: JSON.stringify(selectedClient),
      });
      if (response.ok) {
        setClients(clients.map((c) => (c.id === selectedClient.id ? selectedClient : c)));
        setSelectedClient(null);
        setIsEditing(false);
        showToast("Cliente atualizado com sucesso!", "success");
      } else {
        showToast("Erro ao atualizar cliente.", "error");
      }
    } catch (err) {
      showToast("Erro de conexão ao atualizar cliente.", "error");
    } finally {
      setIsSaving(false);
    }
  }

  // 🔹 SALVAR NOVO CLIENTE
  async function handleSaveNew() {
    if (!newClient.name || !newClient.email || !newClient.company) {
      showToast("Por favor, preencha os campos obrigatórios: Nome, Email e Empresa.", "warning");
      return;
    }

    setIsSaving(true);
    try {
      const response = await apiRequest("/clients", {
        method: "POST",
        body: JSON.stringify(newClient),
      });
      if (response.ok) {
        const data = await response.json();
        setClients([...clients, data.data || data]);
        setNewClient({ name: "", email: "", company: "", phone: "", status: "ativo", notes: "" });
        setIsAdding(false);
        showToast("Cliente adicionado com sucesso!", "success");
      } else {
        showToast("Erro ao salvar novo cliente.", "error");
      }
    } catch (err) {
      showToast("Erro de conexão ao salvar novo cliente.", "error");
    } finally {
      setIsSaving(false);
    }
  }

  if (loading) return <div className="loading">Carregando clientes...</div>;

  const filteredClients = clients.filter((c) =>
    c.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.company?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="clientes-page">
      <h1 className="clientes-title">Clientes</h1>

      {/* BOTÃO ADICIONAR */}
      <button className="btn-add" onClick={() => setIsAdding(true)}>
        + Adicionar Cliente
      </button>

      {/* CARDS */}
      <div className="clientes-cards">
        <div className="cliente-card">
          <h3>Total de Clientes</h3>
          <p>{clients.length}</p>
        </div>

        <div className="cliente-card">
          <h3>Company</h3>
          <p>{[...new Set(clients.map((c) => c.company))].length}</p>
        </div>
      </div>

      {/* TABELA */}
      <div className="clientes-table-container">
        <h2>Lista de Clientes</h2>

        <input
          className="search-input"
          placeholder="Pesquisar cliente, email ou empresa..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />

        <table className="clientes-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Company</th>
              <th>Ações</th>
            </tr>
          </thead>

          <tbody>
            {filteredClients.map((c, i) => (
              <tr key={c.id || i}>
                <td>{c.name || c.nome}</td>
                <td>{c.email}</td>
                <td>{c.company || c.empresa}</td>
                <td>
                  <button className="btn-view" onClick={() => handleView(c)}>
                    Ver
                  </button>

                  <button className="btn-edit" onClick={() => handleEdit(c)}>
                    Editar
                  </button>

                  <button className="btn-delete" onClick={() => handleDelete(c.id!)}>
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
      {isEditing && selectedClient && (
        <div className="modal">
          <div className="modal-content">
            <h2>Editar Cliente</h2>

            <input
              placeholder="Nome"
              value={selectedClient.name || selectedClient.nome || ""}
              onChange={(e) =>
                setSelectedClient({ ...selectedClient, name: e.target.value })
              }
            />

            <input
              placeholder="Email"
              value={selectedClient.email}
              onChange={(e) =>
                setSelectedClient({ ...selectedClient, email: e.target.value })
              }
            />

            <input
              placeholder="Empresa"
              value={selectedClient.company || selectedClient.empresa || ""}
              onChange={(e) =>
                setSelectedClient({ ...selectedClient, company: e.target.value })
              }
            />

            <input
              placeholder="Telefone"
              value={selectedClient.phone || selectedClient.telefone || ""}
              onChange={(e) =>
                setSelectedClient({ ...selectedClient, phone: e.target.value })
              }
            />

            <select
              value={selectedClient.status}
              onChange={(e) =>
                setSelectedClient({ ...selectedClient, status: e.target.value })
              }
            >
              <option value="ativo">Ativo</option>
              <option value="inativo">Inativo</option>
            </select>

            <textarea
              placeholder="Observações"
              value={selectedClient.notes || selectedClient.observacoes || ""}
              onChange={(e) =>
                setSelectedClient({ ...selectedClient, notes: e.target.value })
              }
            />

            <button onClick={handleSaveEdit} disabled={isSaving}>
              {isSaving ? "Salvando..." : "Salvar"}
            </button>
            <button onClick={() => setIsEditing(false)} disabled={isSaving}>Cancelar</button>
          </div>
        </div>
      )}

      {/* 🔹 MODAL ADICIONAR CLIENTE */}
      {isAdding && (
        <div className="modal">
          <div className="modal-content">
            <h2>Adicionar Cliente</h2>

            <input
              placeholder="Nome"
              value={newClient.name || ""}
              onChange={(e) =>
                setNewClient({ ...newClient, name: e.target.value })
              }
            />

            <input
              placeholder="Email"
              value={newClient.email || ""}
              onChange={(e) =>
                setNewClient({ ...newClient, email: e.target.value })
              }
            />

            <input
              placeholder="Empresa"
              value={newClient.company || ""}
              onChange={(e) =>
                setNewClient({ ...newClient, company: e.target.value })
              }
            />

            <input
              placeholder="Telefone"
              value={newClient.phone || ""}
              onChange={(e) =>
                setNewClient({ ...newClient, phone: e.target.value })
              }
            />

            <select
              value={newClient.status || "ativo"}
              onChange={(e) =>
                setNewClient({ ...newClient, status: e.target.value })
              }
            >
              <option value="ativo">Ativo</option>
              <option value="inativo">Inativo</option>
            </select>

            <textarea
              placeholder="Observações"
              value={newClient.notes || ""}
              onChange={(e) =>
                setNewClient({ ...newClient, notes: e.target.value })
              }
            />

            <button onClick={handleSaveNew} disabled={isSaving}>
              {isSaving ? "Salvando..." : "Salvar"}
            </button>
            <button onClick={() => setIsAdding(false)} disabled={isSaving}>Cancelar</button>
          </div>
        </div>
      )}
    </div>
  );
}
