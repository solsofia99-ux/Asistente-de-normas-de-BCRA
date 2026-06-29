import React, { useState, useEffect } from "react";
import {
  ShieldCheck,
  Search,
  Filter,
  Mail,
  Settings,
  Database,
  RefreshCw,
  Trash2,
  Plus,
  CheckCircle2,
  X,
  AlertTriangle,
  FileText,
  ExternalLink,
  History,
  TrendingUp,
  Calendar,
  Info,
  Send,
  Sparkles
} from "lucide-react";
import { Communication, ScraperLog, SmtpConfig } from "./types";

export default function App() {
  // DB State
  const [emails, setEmails] = useState<string[]>([]);
  const [communications, setCommunications] = useState<Communication[]>([]);
  const [logs, setLogs] = useState<ScraperLog[]>([]);
  const [smtpConfig, setSmtpConfig] = useState<SmtpConfig>({
    host: "smtp.gmail.com",
    port: 587,
    secure: false,
    user: "",
    pass: "",
    fromName: "Auditor BCRA Alertas",
    fromEmail: "alertas.bcra@gmail.com",
    useMock: true
  });

  // UI state
  const [activeTab, setActiveTab] = useState<"repository" | "emails" | "settings" | "logs">("repository");
  const [searchQuery, setSearchQuery] = useState("");
  const [yearFilter, setYearFilter] = useState("All");
  const [selectedComm, setSelectedComm] = useState<Communication | null>(null);
  const [notification, setNotification] = useState<{ type: "success" | "error" | "info"; message: string } | null>(null);
  
  // Inputs
  const [newEmail, setNewEmail] = useState("");
  const [isScraping, setIsScraping] = useState(false);
  const [isSavingSmtp, setIsSavingSmtp] = useState(false);
  
  // Simulation Inputs
  const [simNumero, setSimNumero] = useState("");
  const [simTitulo, setSimTitulo] = useState("");
  const [simDesc, setSimDesc] = useState("");
  const [isSimulating, setIsSimulating] = useState(false);

  // Fetch initial data
  const fetchData = async () => {
    try {
      const res = await fetch("/api/data");
      if (res.ok) {
        const data = await res.json();
        setEmails(data.emails || []);
        setCommunications(data.communications || []);
        setLogs(data.logs || []);
        if (data.smtpConfig) {
          setSmtpConfig(data.smtpConfig);
        }
      } else {
        try {
          const errData = await res.json();
          showNotification("error", `Error del servidor: ${errData.error || "Fallo en la base de datos."}`);
        } catch (e) {
          showNotification("error", "Error al conectar con la base de datos local.");
        }
      }
    } catch (err) {
      showNotification("error", "Error de conexión con el servidor.");
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const showNotification = (type: "success" | "error" | "info", message: string) => {
    setNotification({ type, message });
    setTimeout(() => {
      setNotification(null);
    }, 5000);
  };

  // Add Email handler
  const handleAddEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newEmail.trim().toLowerCase();
    if (!trimmed) return;

    // Check email regex
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmed)) {
      showNotification("error", "Formato de correo electrónico inválido.");
      return;
    }

    if (emails.includes(trimmed)) {
      showNotification("error", "El correo electrónico ya se encuentra registrado.");
      return;
    }

    if (emails.length >= 50) {
      showNotification("error", "Límite superado. Se permiten un máximo de 50 correos registrados.");
      return;
    }

    const updatedEmails = [...emails, trimmed];
    try {
      const res = await fetch("/api/emails", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ emails: updatedEmails })
      });
      if (res.ok) {
        setEmails(updatedEmails);
        setNewEmail("");
        showNotification("success", "Correo electrónico agregado correctamente.");
      } else {
        const errData = await res.json();
        showNotification("error", errData.error || "Error al actualizar la lista.");
      }
    } catch (err) {
      showNotification("error", "Error de red al registrar el correo.");
    }
  };

  // Remove Email handler
  const handleRemoveEmail = async (emailToRemove: string) => {
    const updatedEmails = emails.filter(e => e !== emailToRemove);
    try {
      const res = await fetch("/api/emails", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ emails: updatedEmails })
      });
      if (res.ok) {
        setEmails(updatedEmails);
        showNotification("success", "Correo electrónico eliminado correctamente.");
      } else {
        showNotification("error", "Error al actualizar la lista.");
      }
    } catch (err) {
      showNotification("error", "Error de red al eliminar el correo.");
    }
  };

  // Save SMTP handler
  const handleSaveSmtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingSmtp(true);
    try {
      const res = await fetch("/api/smtp-config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(smtpConfig)
      });
      if (res.ok) {
        showNotification("success", "Configuración de alertas SMTP guardada.");
      } else {
        showNotification("error", "Fallo al actualizar la configuración SMTP.");
      }
    } catch (err) {
      showNotification("error", "Error de comunicación con el servidor.");
    } finally {
      setIsSavingSmtp(false);
    }
  };

  // Trigger Scraper
  const handleTriggerScrape = async () => {
    setIsScraping(true);
    showNotification("info", "Iniciando escaneo de novedades en el portal del BCRA...");
    try {
      const res = await fetch("/api/trigger-scrape", { method: "POST" });
      if (res.ok) {
        const result = await res.json();
        await fetchData();
        if (result.newCount > 0 || result.modifiedCount > 0) {
          showNotification(
            "success",
            `Análisis exitoso: ¡Se encontraron ${result.newCount} nuevas normas y ${result.modifiedCount} cambios! Se enviaron ${result.emailsSent} alertas por mail.`
          );
        } else {
          showNotification("success", "El repositorio está al día. No se detectaron nuevas comunicaciones ni modificaciones en el BCRA.");
        }
      } else {
        showNotification("error", "Fallo técnico en la conexión con el buscador oficial.");
      }
    } catch (err) {
      showNotification("error", "Error de red al ejecutar el scraper.");
    } finally {
      setIsScraping(false);
    }
  };

  // Simulation handler for instant tests
  const handleTriggerSimulation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!simNumero || !simTitulo) {
      showNotification("error", "Complete número de comunicación (ej: A-8290) y título.");
      return;
    }

    setIsSimulating(true);
    try {
      const res = await fetch("/api/simulation/add-test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          numero: simNumero,
          titulo: simTitulo,
          descripcion: simDesc
        })
      });

      if (res.ok) {
        const data = await res.json();
        await fetchData();
        showNotification("success", `Inyección exitosa. ¡Alerta disparada! Se simuló el envío de alertas.`);
        setSimNumero("");
        setSimTitulo("");
        setSimDesc("");
      } else {
        showNotification("error", "No se pudo inyectar el registro de prueba.");
      }
    } catch (err) {
      showNotification("error", "Error de red al inyectar simulación.");
    } finally {
      setIsSimulating(false);
    }
  };

  // Database Reset helper
  const handleResetDatabase = async () => {
    if (!confirm("¿Está seguro de que desea restaurar el repositorio y logs al estado inicial? Se perderán las simulaciones.")) {
      return;
    }
    try {
      const res = await fetch("/api/reset-database", { method: "POST" });
      if (res.ok) {
        await fetchData();
        showNotification("success", "La base de datos ha sido reestablecida correctamente.");
      }
    } catch (err) {
      showNotification("error", "Error al reestablecer la base de datos.");
    }
  };

  // Filter & Search Logic
  const filteredComms = communications.filter(comm => {
    const matchesSearch =
      comm.numero.toLowerCase().includes(searchQuery.toLowerCase()) ||
      comm.titulo.toLowerCase().includes(searchQuery.toLowerCase()) ||
      comm.descripcion.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (yearFilter === "All") return matchesSearch;
    return matchesSearch && comm.fecha.startsWith(yearFilter);
  });

  // Simple statistics aggregation
  const statsByYear = {
    "2026": communications.filter(c => c.fecha.startsWith("2026")).length,
    "2025": communications.filter(c => c.fecha.startsWith("2025")).length,
    "2024": communications.filter(c => c.fecha.startsWith("2024")).length,
    "2023": communications.filter(c => c.fecha.startsWith("2023")).length,
    "2022": communications.filter(c => c.fecha.startsWith("2022")).length,
    "2021": communications.filter(c => c.fecha.startsWith("2021")).length,
    "2020": communications.filter(c => c.fecha.startsWith("2020")).length,
  };

  const totalComms = communications.length;

  return (
    <div className="min-h-screen bg-[#0f172a] text-slate-100 flex flex-col font-sans">
      {/* HEADER BAR */}
      <header className="bg-[#1e293b] border-b border-slate-800 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-emerald-500/10 p-2 rounded-lg border border-emerald-500/20">
              <ShieldCheck className="h-8 w-8 text-emerald-400" />
            </div>
            <div>
              <h1 className="text-xl font-semibold tracking-tight text-white flex items-center gap-2">
                Asistente de normas BCRA
                <span className="text-xs font-normal text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                  Comunicaciones Tipo "A"
                </span>
              </h1>
              <p className="text-xs text-slate-400">Control de cumplimiento y alertas automatizadas para firmas contables y auditores</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleTriggerScrape}
              disabled={isScraping}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm transition-all shadow-sm ${
                isScraping
                  ? "bg-emerald-600/50 cursor-wait text-emerald-200"
                  : "bg-emerald-600 hover:bg-emerald-500 text-white active:scale-95"
              }`}
              id="btn-manual-scrape"
            >
              <RefreshCw className={`h-4 w-4 ${isScraping ? "animate-spin" : ""}`} />
              {isScraping ? "Escaneando BCRA..." : "Escanear BCRA Ahora"}
            </button>
            <button
              onClick={handleResetDatabase}
              title="Restaurar de fábrica"
              className="p-2 text-slate-400 hover:text-red-400 hover:bg-slate-800 rounded-lg border border-slate-700 transition"
              id="btn-reset-db"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* NOTIFICATIONS BAR */}
      {notification && (
        <div className={`transition-all duration-300 border-b ${
          notification.type === "success" 
            ? "bg-emerald-950/80 border-emerald-500/30 text-emerald-200" 
            : notification.type === "error"
            ? "bg-red-950/80 border-red-500/30 text-red-200"
            : "bg-blue-950/80 border-blue-500/30 text-blue-200"
        } py-3 px-4 text-center text-sm font-medium flex items-center justify-center gap-2 relative`}>
          {notification.type === "success" && <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />}
          {notification.type === "error" && <AlertTriangle className="h-4 w-4 text-red-400 shrink-0" />}
          {notification.type === "info" && <Info className="h-4 w-4 text-blue-400 shrink-0" />}
          <span>{notification.message}</span>
          <button onClick={() => setNotification(null)} className="absolute right-4 hover:opacity-80 p-1">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* SUB-HEADER METRICS SUMMARY */}
      <section className="bg-[#111c30] border-b border-slate-800/80 py-4 px-4">
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-slate-900/60 p-3 rounded-lg border border-slate-800 flex items-center gap-3">
            <Database className="h-5 w-5 text-emerald-400 shrink-0" />
            <div>
              <p className="text-[10px] uppercase tracking-wider text-slate-500 font-bold">Total Repositorio</p>
              <p className="text-lg font-semibold text-slate-100">{totalComms} Normas</p>
            </div>
          </div>

          <div className="bg-slate-900/60 p-3 rounded-lg border border-slate-800 flex items-center gap-3">
            <Mail className="h-5 w-5 text-blue-400 shrink-0" />
            <div>
              <p className="text-[10px] uppercase tracking-wider text-slate-500 font-bold">Auditores Registrados</p>
              <p className="text-lg font-semibold text-slate-100">{emails.length} / 50 Mails</p>
            </div>
          </div>

          <div className="bg-slate-900/60 p-3 rounded-lg border border-slate-800 flex items-center gap-3">
            <History className="h-5 w-5 text-yellow-400 shrink-0" />
            <div>
              <p className="text-[10px] uppercase tracking-wider text-slate-500 font-bold">Frecuencia de Daemon</p>
              <p className="text-lg font-semibold text-slate-100">Diario 10:00 AM</p>
            </div>
          </div>

          <div className="bg-slate-900/60 p-3 rounded-lg border border-slate-800 flex items-center gap-3">
            <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse shrink-0"></div>
            <div>
              <p className="text-[10px] uppercase tracking-wider text-slate-500 font-bold">Monitoreo Oficial</p>
              <p className="text-lg font-semibold text-slate-100">Activo y Listo</p>
            </div>
          </div>
        </div>
      </section>

      {/* NAVIGATION TABS */}
      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 mt-6">
        <div className="border-b border-slate-800 flex flex-wrap gap-2">
          <button
            onClick={() => setActiveTab("repository")}
            className={`px-4 py-2.5 font-medium text-sm border-b-2 transition-all flex items-center gap-2 ${
              activeTab === "repository"
                ? "border-emerald-500 text-emerald-400 bg-slate-900/40"
                : "border-transparent text-slate-400 hover:text-slate-200 hover:border-slate-700"
            }`}
            id="tab-repository"
          >
            <FileText className="h-4 w-4" />
            Repositorio de Normas
          </button>

          <button
            onClick={() => setActiveTab("emails")}
            className={`px-4 py-2.5 font-medium text-sm border-b-2 transition-all flex items-center gap-2 ${
              activeTab === "emails"
                ? "border-emerald-500 text-emerald-400 bg-slate-900/40"
                : "border-transparent text-slate-400 hover:text-slate-200 hover:border-slate-700"
            }`}
            id="tab-emails"
          >
            <Mail className="h-4 w-4" />
            Configurar Destinatarios ({emails.length})
          </button>

          <button
            onClick={() => setActiveTab("settings")}
            className={`px-4 py-2.5 font-medium text-sm border-b-2 transition-all flex items-center gap-2 ${
              activeTab === "settings"
                ? "border-emerald-500 text-emerald-400 bg-slate-900/40"
                : "border-transparent text-slate-400 hover:text-slate-200 hover:border-slate-700"
            }`}
            id="tab-settings"
          >
            <Settings className="h-4 w-4" />
            Prueba de Alertas & SMTP
          </button>

          <button
            onClick={() => setActiveTab("logs")}
            className={`px-4 py-2.5 font-medium text-sm border-b-2 transition-all flex items-center gap-2 ${
              activeTab === "logs"
                ? "border-emerald-500 text-emerald-400 bg-slate-900/40"
                : "border-transparent text-slate-400 hover:text-slate-200 hover:border-slate-700"
            }`}
            id="tab-logs"
          >
            <History className="h-4 w-4" />
            Registro de Auditoría ({logs.length})
          </button>
        </div>
      </div>

      {/* CORE PAGES CONTAINER */}
      <main className="flex-grow max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6">
        
        {/* TAB 1: REPOSITORY */}
        {activeTab === "repository" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Left Column: Repository Filter and List */}
            <div className="lg:col-span-2 space-y-4">
              {/* Filter controls */}
              <div className="bg-[#1e293b] p-4 rounded-xl border border-slate-800 shadow-sm flex flex-col md:flex-row items-center gap-3">
                <div className="relative flex-grow w-full">
                  <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Buscar por número de norma, palabra clave (ej: divisas)..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg pl-9 pr-4 py-2 text-sm text-slate-100 placeholder-slate-400 focus:outline-none focus:border-emerald-500"
                    id="input-search-normas"
                  />
                </div>

                <div className="flex items-center gap-2 w-full md:w-auto shrink-0">
                  <Filter className="h-4 w-4 text-emerald-400 shrink-0" />
                  <select
                    value={yearFilter}
                    onChange={(e) => setYearFilter(e.target.value)}
                    className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-emerald-500 w-full"
                    id="select-year-filter"
                  >
                    <option value="All">Todos los años</option>
                    <option value="2026">Año 2026</option>
                    <option value="2025">Año 2025</option>
                    <option value="2024">Año 2024</option>
                    <option value="2023">Año 2023</option>
                    <option value="2022">Año 2022</option>
                    <option value="2021">Año 2021</option>
                    <option value="2020">Año 2020</option>
                  </select>
                </div>
              </div>

              {/* Norms List */}
              <div className="space-y-3" id="norms-list">
                {filteredComms.length === 0 ? (
                  <div className="bg-[#1e293b] p-12 text-center rounded-xl border border-slate-800">
                    <AlertTriangle className="h-10 w-10 text-yellow-400 mx-auto mb-3" />
                    <h3 className="text-lg font-medium text-slate-200">No se encontraron normas</h3>
                    <p className="text-sm text-slate-400 mt-1">Pruebe modificando los filtros de búsqueda o ejecute un escaneo del BCRA.</p>
                  </div>
                ) : (
                  filteredComms.map((comm) => (
                    <div
                      key={comm.id}
                      onClick={() => setSelectedComm(comm)}
                      className={`bg-[#1e293b] p-4 rounded-xl border transition-all cursor-pointer hover:border-slate-600 flex flex-col md:flex-row gap-4 items-start ${
                        selectedComm?.id === comm.id ? "border-emerald-500 bg-slate-900/60" : "border-slate-800"
                      }`}
                    >
                      <div className="flex items-center md:flex-col justify-between w-full md:w-28 shrink-0 bg-slate-900/80 p-3 rounded-lg border border-slate-700/60 text-center gap-1">
                        <span className="text-emerald-400 font-bold text-lg">{comm.numero}</span>
                        <span className="text-[10px] text-slate-400 bg-slate-800 px-2 py-0.5 rounded border border-slate-700 flex items-center gap-1 mt-1 justify-center">
                          <Calendar className="h-3 w-3 shrink-0" /> {comm.fecha}
                        </span>
                      </div>

                      <div className="flex-grow space-y-1">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-semibold text-slate-100 hover:text-emerald-300 text-sm md:text-base leading-snug">
                            {comm.titulo}
                          </h3>
                        </div>
                        <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                          {comm.descripcion}
                        </p>
                        <div className="flex items-center gap-4 text-[11px] text-slate-500 pt-1">
                          <span>Modificada: <strong className="text-slate-400">{comm.fechaModificacion}</strong></span>
                          <span>•</span>
                          <span className="bg-slate-800 px-2 py-0.5 rounded text-slate-400 border border-slate-700/50">
                            {comm.origen === "SYSTEM_SEED" ? "Base Inicial" : "BCRA Online"}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Right Column: Selected Norm Detail & Statistics */}
            <div className="space-y-6">
              
              {/* Selected Norm Detail Card */}
              <div className="bg-[#1e293b] rounded-xl border border-slate-800 p-5 shadow-sm space-y-4">
                <h3 className="text-sm uppercase tracking-wider text-slate-400 font-semibold border-b border-slate-800 pb-2">
                  Detalle del Documento Seleccionado
                </h3>
                
                {selectedComm ? (
                  <div className="space-y-4" id="selected-norm-detail">
                    <div className="flex items-center justify-between">
                      <span className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-lg font-bold px-3 py-1 rounded-lg">
                        {selectedComm.numero}
                      </span>
                      <span className="text-xs text-slate-400 flex items-center gap-1 bg-slate-900 px-2 py-1 rounded">
                        <Calendar className="h-3.5 w-3.5" /> {selectedComm.fecha}
                      </span>
                    </div>

                    <div>
                      <h4 className="font-semibold text-slate-100 text-base leading-snug">
                        {selectedComm.titulo}
                      </h4>
                      <p className="text-xs text-slate-500 mt-1">
                        Última modificación identificada: {selectedComm.fechaModificacion}
                      </p>
                    </div>

                    <div className="bg-slate-900/80 p-3 rounded-lg border border-slate-800 text-xs text-slate-300 leading-relaxed space-y-2">
                      <p className="font-semibold text-slate-400 uppercase tracking-wide text-[10px]">Resumen Operativo:</p>
                      <p>{selectedComm.descripcion}</p>
                    </div>

                    <div className="pt-2">
                      <a
                        href={selectedComm.link}
                        target="_blank"
                        referrerPolicy="no-referrer"
                        className="w-full bg-[#3b82f6] hover:bg-blue-500 text-white font-medium py-2 px-4 rounded-lg text-sm flex items-center justify-center gap-2 transition active:scale-95 shadow-sm"
                        id="btn-download-pdf"
                      >
                        <ExternalLink className="h-4 w-4" />
                        Acceder al PDF del BCRA
                      </a>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-12 text-slate-500 text-xs space-y-2">
                    <FileText className="h-8 w-8 text-slate-600 mx-auto" />
                    <p>Seleccione una norma de la lista de la izquierda para desplegar sus detalles y enlaces oficiales de descarga.</p>
                  </div>
                )}
              </div>

              {/* Statistics Card (Custom beautiful responsive SVG chart) */}
              <div className="bg-[#1e293b] rounded-xl border border-slate-800 p-5 shadow-sm">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
                  <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
                    <TrendingUp className="h-4 w-4 text-emerald-400" />
                    Publicación Histórica
                  </h3>
                  <span className="text-[10px] text-slate-400 uppercase font-bold">Por Año (Serie A)</span>
                </div>

                <div className="space-y-3">
                  {Object.entries(statsByYear).map(([year, count]) => {
                    const maxVal = Math.max(...Object.values(statsByYear), 1);
                    const percentage = (count / maxVal) * 100;
                    return (
                      <div key={year} className="space-y-1">
                        <div className="flex justify-between text-xs font-medium">
                          <span className="text-slate-300 font-mono">{year}</span>
                          <span className="text-slate-400 font-bold">{count} normas</span>
                        </div>
                        <div className="w-full bg-slate-900 rounded-full h-2 overflow-hidden border border-slate-800">
                          <div
                            className="bg-gradient-to-r from-emerald-600 to-emerald-400 h-full rounded-full transition-all duration-500"
                            style={{ width: `${percentage}%` }}
                          ></div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="bg-slate-900/50 p-3 rounded-lg border border-slate-800 mt-4 text-[11px] text-slate-400 flex gap-2">
                  <Info className="h-4 w-4 text-emerald-400 shrink-0" />
                  <p>La base de datos contiene los registros consolidados desde el 01/01/2020 para análisis cruzado de auditoría externa.</p>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* TAB 2: EMAILS CONFIGURATION */}
        {activeTab === "emails" && (
          <div className="bg-[#1e293b] rounded-xl border border-slate-800 p-6 shadow-sm space-y-6">
            <div className="border-b border-slate-800 pb-4">
              <h2 className="text-lg font-semibold text-slate-100 flex items-center gap-2">
                <Mail className="h-5 w-5 text-emerald-400" />
                Configurar Lista de Mails de Auditoría
              </h2>
              <p className="text-sm text-slate-400 mt-1">
                Administre la lista de distribución de los auditores y profesionales que deben recibir alertas automáticas. El sistema soporta un máximo de **50 destinatarios**.
              </p>
            </div>

            {/* Email Registration Form */}
            <form onSubmit={handleAddEmail} className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-grow">
                <Mail className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <input
                  type="email"
                  placeholder="ejemplo@estudiocontable.com.ar"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg pl-9 pr-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                  id="input-new-email"
                />
              </div>
              <button
                type="submit"
                className="bg-emerald-600 hover:bg-emerald-500 text-white font-medium px-6 py-2.5 rounded-lg text-sm transition flex items-center justify-center gap-2 active:scale-95 shadow"
                id="btn-add-email"
              >
                <Plus className="h-4 w-4" />
                Agregar Auditor
              </button>
            </form>

            {/* Recipients Table */}
            <div className="space-y-4">
              <div className="flex justify-between items-center text-xs text-slate-400 font-bold uppercase tracking-wider">
                <span>Destinatarios Registrados</span>
                <span className="bg-slate-800 px-2.5 py-1 rounded border border-slate-700 text-emerald-400">
                  {emails.length} / 50 Registrados
                </span>
              </div>

              {emails.length === 0 ? (
                <div className="bg-slate-900/60 p-12 text-center rounded-xl border border-slate-800 border-dashed">
                  <Mail className="h-10 w-10 text-slate-500 mx-auto mb-2" />
                  <p className="text-slate-400 text-sm">No hay correos registrados.</p>
                  <p className="text-xs text-slate-500 mt-1">Agregue un mail arriba para recibir las notificaciones automáticas diarias.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {emails.map((email) => (
                    <div
                      key={email}
                      className="bg-slate-900/80 p-3 rounded-lg border border-slate-700 flex items-center justify-between gap-3 group hover:border-slate-500 transition"
                    >
                      <div className="flex items-center gap-2 overflow-hidden">
                        <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></div>
                        <span className="text-xs text-slate-200 font-mono truncate">{email}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveEmail(email)}
                        className="text-slate-500 hover:text-red-400 p-1 rounded hover:bg-slate-800 transition"
                        title="Eliminar de la lista"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-emerald-950/20 p-4 rounded-xl border border-emerald-500/20 text-xs text-emerald-300 leading-relaxed flex gap-3">
              <Info className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-semibold text-emerald-200">ℹ️ Programación del Servicio de Alertas:</p>
                <p>
                  El sistema ejecuta el escaneo automatizado en el portal oficial de comunicaciones del Banco Central (BCRA) **todos los días a las 10:00 AM**. Si se detectan nuevas comunicaciones de la serie "A", o si se modifican las vigentes, se enviará un reporte unificado con el PDF de descarga a toda la lista de correos registrada arriba de forma inmediata. Si no hay cambios, no se enviarán correos para evitar saturación de bandejas de entrada.
                </p>
              </div>
            </div>

          </div>
        )}

        {/* TAB 3: ALERT SIMULATIONS & SMTP */}
        {activeTab === "settings" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* SMTP Settings */}
            <div className="bg-[#1e293b] rounded-xl border border-slate-800 p-6 shadow-sm space-y-6">
              <div className="border-b border-slate-800 pb-3">
                <h2 className="text-lg font-semibold text-slate-100 flex items-center gap-2">
                  <Settings className="h-5 w-5 text-emerald-400" />
                  Configuración del Servidor SMTP (Gmail / Pro)
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  Establezca el servidor de salida para el envío de alertas reales. Para uso sin servidor de correo propio, active el modo de simulación segura.
                </p>
              </div>

              <form onSubmit={handleSaveSmtp} className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-slate-900 rounded-lg border border-slate-800">
                  <div>
                    <label className="text-xs font-bold text-slate-300 block">Modo Simulado (Mock SMTP)</label>
                    <span className="text-[11px] text-slate-500">Prueba alertas inmediatamente en consola sin credenciales reales</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={smtpConfig.useMock}
                    onChange={(e) => setSmtpConfig({ ...smtpConfig, useMock: e.target.checked })}
                    className="w-4 h-4 text-emerald-500 rounded border-slate-700 bg-slate-900 focus:ring-emerald-500"
                    id="chk-smtp-mock"
                  />
                </div>

                {!smtpConfig.useMock && (
                  <div className="space-y-3 transition-all duration-300">
                    <div className="grid grid-cols-3 gap-3">
                      <div className="col-span-2">
                        <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wide block mb-1">Host SMTP</label>
                        <input
                          type="text"
                          value={smtpConfig.host}
                          onChange={(e) => setSmtpConfig({ ...smtpConfig, host: e.target.value })}
                          className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-emerald-500"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wide block mb-1">Puerto</label>
                        <input
                          type="number"
                          value={smtpConfig.port}
                          onChange={(e) => setSmtpConfig({ ...smtpConfig, port: Number(e.target.value) })}
                          className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-emerald-500"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wide block mb-1">Usuario / Gmail</label>
                        <input
                          type="text"
                          placeholder="tu.correo@gmail.com"
                          value={smtpConfig.user}
                          onChange={(e) => setSmtpConfig({ ...smtpConfig, user: e.target.value })}
                          className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-emerald-500"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wide block mb-1">Contraseña de Aplicación</label>
                        <input
                          type="password"
                          placeholder="••••••••••••••••"
                          value={smtpConfig.pass}
                          onChange={(e) => setSmtpConfig({ ...smtpConfig, pass: e.target.value })}
                          className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-emerald-500"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wide block mb-1">Nombre Remitente</label>
                        <input
                          type="text"
                          value={smtpConfig.fromName}
                          onChange={(e) => setSmtpConfig({ ...smtpConfig, fromName: e.target.value })}
                          className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-emerald-500"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wide block mb-1">Correo Remitente</label>
                        <input
                          type="email"
                          placeholder="remitente@estudio.com"
                          value={smtpConfig.fromEmail}
                          onChange={(e) => setSmtpConfig({ ...smtpConfig, fromEmail: e.target.value })}
                          className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-emerald-500"
                        />
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={smtpConfig.secure}
                        onChange={(e) => setSmtpConfig({ ...smtpConfig, secure: e.target.checked })}
                        className="w-3.5 h-3.5 text-emerald-500 rounded border-slate-700 bg-slate-900 focus:ring-emerald-500"
                      />
                      <label className="text-[11px] text-slate-400">Usar SSL / Conexión Segura (Requerido para puerto 465)</label>
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSavingSmtp}
                  className="w-full bg-slate-700 hover:bg-slate-600 border border-slate-600 text-white font-medium py-2 px-4 rounded-lg text-xs transition active:scale-95"
                >
                  {isSavingSmtp ? "Guardando..." : "Guardar Configuración SMTP"}
                </button>
              </form>

              <div className="bg-slate-900/60 p-4 rounded-lg border border-slate-800 text-xs text-slate-400 space-y-2">
                <p className="font-semibold text-slate-300">💡 Instrucciones para conectar Gmail Real:</p>
                <ol className="list-decimal pl-4 space-y-1">
                  <li>Active su cuenta con Autenticación en 2 Pasos de Google.</li>
                  <li>Genere una "Contraseña de Aplicación" en la configuración de seguridad de Google.</li>
                  <li>Use como Host: <span className="font-mono text-emerald-400">smtp.gmail.com</span>, Puerto: <span className="font-mono text-emerald-400">587</span>, active la contraseña de aplicación generada.</li>
                </ol>
              </div>
            </div>

            {/* Test Widget / Simulation Panel */}
            <div className="bg-[#1e293b] rounded-xl border border-slate-800 p-6 shadow-sm space-y-6">
              <div className="border-b border-slate-800 pb-3">
                <h2 className="text-lg font-semibold text-slate-100 flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-emerald-400" />
                  Prueba de Alertas Instantáneas
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  Inyecte una comunicación simulada para probar inmediatamente la detección de cambios o nuevas normas y comprobar el despacho de alertas.
                </p>
              </div>

              <form onSubmit={handleTriggerSimulation} className="space-y-3">
                <div>
                  <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wide block mb-1">
                    Número de Comunicación a simular
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="ej: A-8265"
                    value={simNumero}
                    onChange={(e) => setSimNumero(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                    id="input-sim-numero"
                  />
                  <p className="text-[10px] text-slate-500 mt-0.5">Si usa uno existente (ej: A-8250) simulará una MODIFICACIÓN de esa norma.</p>
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wide block mb-1">
                    Título de la Norma
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="ej: Modificaciones del mercado único de cambios y liquidaciones..."
                    value={simTitulo}
                    onChange={(e) => setSimTitulo(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                    id="input-sim-titulo"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wide block mb-1">
                    Resumen Detallado
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Describa el contenido normativo que los auditores recibirán en su correo electrónico..."
                    value={simDesc}
                    onChange={(e) => setSimDesc(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500 font-sans"
                    id="textarea-sim-desc"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSimulating}
                  className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-medium py-2.5 px-4 rounded-lg text-xs transition flex items-center justify-center gap-2 active:scale-95 shadow-md"
                  id="btn-trigger-simulation"
                >
                  <Send className="h-4 w-4" />
                  {isSimulating ? "Inyectando prueba..." : "Disparar Alerta de Prueba (Simulación)"}
                </button>
              </form>

              <div className="bg-yellow-500/10 p-4 rounded-lg border border-yellow-500/20 text-xs text-yellow-200 flex gap-2">
                <AlertTriangle className="h-5 w-5 text-yellow-500 shrink-0 mt-0.5" />
                <p>
                  Al hacer clic en el botón, el sistema agregará la norma al repositorio y enviará correos de simulación (si Mock está activo se verán reflejados en la consola y registros de auditoría; si Mock está inactivo se enviarán correos SMTP reales).
                </p>
              </div>
            </div>

          </div>
        )}

        {/* TAB 4: AUDIT LOGS */}
        {activeTab === "logs" && (
          <div className="bg-[#1e293b] rounded-xl border border-slate-800 p-6 shadow-sm space-y-6">
            <div className="border-b border-slate-800 pb-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-semibold text-slate-100 flex items-center gap-2">
                  <History className="h-5 w-5 text-emerald-400" />
                  Registro de Ejecuciones Históricas (Daemon Auditor)
                </h2>
                <p className="text-sm text-slate-400 mt-1">
                  Monitoreo de ejecuciones programadas y manuales del recolector de comunicaciones BCRA.
                </p>
              </div>

              <div className="text-xs bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-300">
                Daemon Status: <span className="text-emerald-400 font-bold">● OPERATIVO</span>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse" id="logs-table">
                <thead>
                  <tr className="border-b border-slate-700 text-slate-400 uppercase tracking-wider text-[11px] font-bold bg-slate-900/60">
                    <th className="py-3 px-4">Fecha y Hora</th>
                    <th className="py-3 px-4">Estado</th>
                    <th className="py-3 px-4">Análisis</th>
                    <th className="py-3 px-4">Nuevas</th>
                    <th className="py-3 px-4">Modificaciones</th>
                    <th className="py-3 px-4">Mails Enviados</th>
                    <th className="py-3 px-4">Detalle / Mensaje</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 text-xs text-slate-300">
                  {logs.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-slate-500">
                        No hay ejecuciones registradas en el historial todavía.
                      </td>
                    </tr>
                  ) : (
                    logs.map((log) => (
                      <tr key={log.id} className="hover:bg-slate-900/40">
                        <td className="py-3 px-4 font-mono text-slate-400">{log.timestamp}</td>
                        <td className="py-3 px-4">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            log.status === "SUCCESS" ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" : "bg-red-500/10 text-red-400 border border-red-500/20"
                          }`}>
                            {log.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 font-semibold">{log.foundCount} normas</td>
                        <td className="py-3 px-4 text-emerald-400 font-bold">+{log.newCount}</td>
                        <td className="py-3 px-4 text-yellow-400 font-bold">{log.modifiedCount}</td>
                        <td className="py-3 px-4 text-blue-400 font-bold">{log.emailsSent} sent</td>
                        <td className="py-3 px-4 max-w-xs truncate text-slate-400" title={log.message}>{log.message}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

      </main>

      {/* FOOTER COOPERATIVE PANEL */}
      <footer className="bg-[#1e293b] border-t border-slate-800 py-6 text-slate-400 text-xs text-center mt-auto">
        <div className="max-w-7xl mx-auto px-4 space-y-2">
          <p>© 2026 Asistente de normas BCRA. Diseñado con altos estándares de cumplimiento normativo contable y legal.</p>
          <p className="text-[10px] text-slate-500">
            Conectado de forma segura con el portal de comunicaciones tipo A del Banco Central de la República Argentina desde el 01/01/2020.
          </p>
        </div>
      </footer>
    </div>
  );
}
