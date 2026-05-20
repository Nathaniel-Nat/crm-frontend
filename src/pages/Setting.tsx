import { useState } from "react";


type UserSettings = {
  name: string;
  email: string;
  password: string;
  notifications: boolean;
  theme: "light" | "dark";
};

export default function Settings(): JSX.Element {
  const [settings, setSettings] = useState<UserSettings>({
    name: "Carla Geraldo",
    email: "carlageraldo@ncr.com",
    password: "carla123",
    notifications: true,
    theme: "dark",
  });

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) {
    const { name, value, type } = e.target;

    setSettings({
      ...settings,
      [name]:
        type === "checkbox"
          ? (e.target as HTMLInputElement).checked
          : value,
    });
  }

  function handleSave() {
    alert("Configurações salvas com sucesso!");
    console.log(settings);  
  }

  return (
    <div className="settings-page">
      <h1>⚙️ Settings</h1>

      {/* PERFIL */}
      <div className="settings-card">
        <h2>Perfil</h2>

        <input
          name="name"
          value={settings.name}
          onChange={handleChange}
          placeholder="Nome"
        />

        <input
          name="email"
          value={settings.email}
          onChange={handleChange}
          placeholder="Email"
        />
      </div>

      {/* PASSWORD */}
      <div className="settings-card">
        <h2>Alterar Password</h2>

        <input
          name="password"
          type="password"
          value={settings.password}
          onChange={handleChange}
          placeholder="Nova password"
        />
      </div>

      {/* PREFERÊNCIAS */}
      <div className="settings-card">
        <h2>Preferências</h2>

        <label>
          <input
            type="checkbox"
            name="notifications"
            checked={settings.notifications}
            onChange={handleChange}
          />
          Ativar notificações
        </label>

        <select
          name="theme"
          value={settings.theme}
          onChange={handleChange}
        >
          <option value="light">Light</option>
          <option value="dark">Dark</option>
        </select>
      </div>

      <button className="btn-save" onClick={handleSave}>
        Salvar alterações
      </button>
    </div>
  );
}
