
import { useEffect, useMemo, useState } from "react";
import "./App.css";

const STORAGE_KEY = "studyflow_tasks_v1";

function dateOffset(offset = 0) {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function createId() {
  return globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random()}`;
}

const starterTasks = [
  {
    id: "task-1",
    title: "Diferansiyel denklemler konu tekrarı",
    subject: "Matematik",
    dueDate: dateOffset(0),
    priority: "Yüksek",
    completed: false,
    completedAt: null,
    notes: "Ders notlarından ilk üç konuyu tekrar et."
  },
  {
    id: "task-2",
    title: "Python veri analizi alıştırmaları",
    subject: "Programlama",
    dueDate: dateOffset(1),
    priority: "Orta",
    completed: false,
    completedAt: null,
    notes: "Pandas ile veri inceleme."
  },
  {
    id: "task-3",
    title: "Operasyon araştırması soru çözümü",
    subject: "Operasyon Araştırması",
    dueDate: dateOffset(2),
    priority: "Yüksek",
    completed: false,
    completedAt: null,
    notes: "Doğrusal programlama soruları."
  },
  {
    id: "task-4",
    title: "Excel eğitim notlarını gözden geçir",
    subject: "Excel",
    dueDate: dateOffset(3),
    priority: "Düşük",
    completed: true,
    completedAt: new Date().toISOString(),
    notes: ""
  }
];

const filters = [
  { id: "all", label: "Tüm görevler", icon: "▦" },
  { id: "today", label: "Bugün", icon: "◷" },
  { id: "upcoming", label: "Yaklaşanlar", icon: "▤" },
  { id: "completed", label: "Tamamlananlar", icon: "✓" }
];

function formatDate(dateString) {
  if (!dateString) return "Tarih belirtilmedi";

  const today = dateOffset(0);
  const tomorrow = dateOffset(1);

  if (dateString === today) return "Bugün";
  if (dateString === tomorrow) return "Yarın";

  const date = new Date(`${dateString}T00:00:00`);

  return new Intl.DateTimeFormat("tr-TR", {
    day: "numeric",
    month: "short"
  }).format(date);
}

function App() {
  const [tasks, setTasks] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : starterTasks;
    } catch {
      return starterTasks;
    }
  });

  const [activeFilter, setActiveFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const emptyForm = {
    title: "",
    subject: "",
    dueDate: dateOffset(0),
    priority: "Orta",
    notes: ""
  };

  const [formData, setFormData] = useState(emptyForm);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  }, [tasks]);

  const today = dateOffset(0);
  const completedCount = tasks.filter((task) => task.completed).length;
  const pendingCount = tasks.length - completedCount;
  const todayCount = tasks.filter(
    (task) => !task.completed && task.dueDate === today
  ).length;

  const progress = tasks.length
    ? Math.round((completedCount / tasks.length) * 100)
    : 0;

  const visibleTasks = useMemo(() => {
    return tasks
      .filter((task) => {
        if (activeFilter === "today") {
          return !task.completed && task.dueDate === today;
        }

        if (activeFilter === "upcoming") {
          return !task.completed && task.dueDate > today;
        }

        if (activeFilter === "completed") {
          return task.completed;
        }

        return true;
      })
      .filter((task) => {
        const text = `${task.title} ${task.subject}`.toLocaleLowerCase("tr-TR");
        return text.includes(search.toLocaleLowerCase("tr-TR"));
      })
      .sort((a, b) => {
        if (a.completed !== b.completed) {
          return a.completed ? 1 : -1;
        }
        return a.dueDate.localeCompare(b.dueDate);
      });
  }, [tasks, activeFilter, today, search]);

  const subjects = [...new Set(tasks.map((task) => task.subject).filter(Boolean))];

  const weekDays = useMemo(() => {
    const now = new Date();
    const monday = new Date(now);
    const day = monday.getDay();
    monday.setDate(monday.getDate() + (day === 0 ? -6 : 1 - day));
    monday.setHours(0, 0, 0, 0);

    return Array.from({ length: 7 }, (_, index) => {
      const date = new Date(monday);
      date.setDate(monday.getDate() + index);
      const key = dateOffset(
        Math.round((date - new Date(today + "T00:00:00")) / 86400000)
      );

      const count = tasks.filter((task) => {
        if (!task.completedAt) return false;
        return dateOffset(
          Math.round(
            (new Date(task.completedAt).setHours(0, 0, 0, 0) -
              new Date(today + "T00:00:00")) /
              86400000
          )
        ) === key;
      }).length;

      return {
        label: new Intl.DateTimeFormat("tr-TR", {
          weekday: "short"
        }).format(date),
        count
      };
    });
  }, [tasks, today]);

  const maxWeeklyCount = Math.max(...weekDays.map((day) => day.count), 1);

  function openNewTask() {
    setEditingId(null);
    setFormData({ ...emptyForm });
    setFormOpen(true);
  }

  function openEditTask(task) {
    setEditingId(task.id);
    setFormData({
      title: task.title,
      subject: task.subject,
      dueDate: task.dueDate,
      priority: task.priority,
      notes: task.notes || ""
    });
    setFormOpen(true);
  }

  function saveTask(event) {
    event.preventDefault();

    if (!formData.title.trim() || !formData.subject.trim()) return;

    if (editingId) {
      setTasks((previous) =>
        previous.map((task) =>
          task.id === editingId
            ? {
                ...task,
                ...formData,
                title: formData.title.trim(),
                subject: formData.subject.trim()
              }
            : task
        )
      );
    } else {
      setTasks((previous) => [
        {
          id: createId(),
          ...formData,
          title: formData.title.trim(),
          subject: formData.subject.trim(),
          completed: false,
          completedAt: null
        },
        ...previous
      ]);
    }

    setFormOpen(false);
    setEditingId(null);
    setFormData({ ...emptyForm });
  }

  function toggleTask(id) {
    setTasks((previous) =>
      previous.map((task) => {
        if (task.id !== id) return task;

        const nextCompleted = !task.completed;

        return {
          ...task,
          completed: nextCompleted,
          completedAt: nextCompleted ? new Date().toISOString() : null
        };
      })
    );
  }

  function deleteTask(id) {
    const approved = window.confirm("Bu görevi silmek istediğine emin misin?");
    if (!approved) return;

    setTasks((previous) => previous.filter((task) => task.id !== id));
  }

  const greeting =
    new Date().getHours() < 12
      ? "Günaydın"
      : new Date().getHours() < 18
        ? "İyi günler"
        : "İyi akşamlar";

  const activeFilterLabel =
    filters.find((filter) => filter.id === activeFilter)?.label ?? "Tüm görevler";

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-logo">S</div>
          <div>
            <div className="brand-name">studyflow</div>
            <div className="brand-subtitle">öğrenci çalışma alanı</div>
          </div>
        </div>

        <div className="sidebar-section-label">ÇALIŞMA ALANI</div>

        <nav className="sidebar-nav">
          {filters.map((filter) => (
            <button
              key={filter.id}
              className={`nav-link ${
                activeFilter === filter.id ? "active" : ""
              }`}
              onClick={() => setActiveFilter(filter.id)}
            >
              <span className="nav-icon">{filter.icon}</span>
              <span>{filter.label}</span>
              {filter.id === "today" && todayCount > 0 && (
                <span className="nav-count">{todayCount}</span>
              )}
            </button>
          ))}
        </nav>

        <div className="sidebar-section-label subject-label">DERSLERİM</div>

        <div className="subject-list">
          {subjects.length ? (
            subjects.map((subject, index) => (
              <button
                key={subject}
                className="subject-link"
                onClick={() => {
                  setActiveFilter("all");
                  setSearch(subject);
                }}
              >
                <span className={`subject-dot dot-${index % 5}`} />
                {subject}
              </button>
            ))
          ) : (
            <p className="sidebar-empty">Henüz ders eklenmedi.</p>
          )}
        </div>

        <div className="sidebar-bottom">
          <div className="profile-avatar">Ö</div>
          <div>
            <strong>Öğrenci hesabı</strong>
            <span>Kişisel çalışma alanı</span>
          </div>
          <span className="profile-menu">•••</span>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumb">Çalışma alanım <span>/</span> Genel bakış</div>
          <div className="topbar-date">
            <span>◷</span>
            {new Intl.DateTimeFormat("tr-TR", {
              day: "numeric",
              month: "long",
              year: "numeric"
            }).format(new Date())}
          </div>
        </header>

        <section className="welcome-row">
          <div>
            <div className="eyebrow">KİŞİSEL ÇALIŞMA PANELİN</div>
            <h1>{greeting}! Bugün neye odaklanıyoruz? <span>✦</span></h1>
            <p>Planını oluştur, adımlarını tamamla ve gelişimini takip et.</p>
          </div>

          <button className="primary-button" onClick={openNewTask}>
            <span>＋</span> Yeni görev ekle
          </button>
        </section>

        <section className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon icon-purple">◷</div>
            <div className="stat-label">Bugünkü görevler</div>
            <div className="stat-value">{todayCount}</div>
            <div className="stat-note">Bugün tamamlanması gereken</div>
          </div>

          <div className="stat-card">
            <div className="stat-icon icon-orange">▤</div>
            <div className="stat-label">Bekleyen görevler</div>
            <div className="stat-value">{pendingCount}</div>
            <div className="stat-note">Henüz tamamlanmamış</div>
          </div>

          <div className="stat-card">
            <div className="stat-icon icon-green">✓</div>
            <div className="stat-label">Tamamlanan görevler</div>
            <div className="stat-value">{completedCount}</div>
            <div className="stat-note">Harika, devam et!</div>
          </div>

          <div className="stat-card progress-stat">
            <div className="stat-icon icon-blue">↗</div>
            <div className="stat-label">Genel ilerleme</div>
            <div className="stat-value">%{progress}</div>
            <div className="mini-progress">
              <span style={{ width: `${progress}%` }} />
            </div>
          </div>
        </section>

        <div className="dashboard-grid">
          <section className="tasks-panel panel">
            <div className="panel-heading">
              <div>
                <div className="eyebrow">GÖREV YÖNETİMİ</div>
                <h2>{activeFilterLabel}</h2>
                <p>Çalışmalarını düzenle ve ilerlemeni takip et.</p>
              </div>

              <button className="small-add-button" onClick={openNewTask}>
                ＋ Görev ekle
              </button>
            </div>

            <div className="task-toolbar">
              <div className="filter-tabs">
                {filters.map((filter) => (
                  <button
                    key={filter.id}
                    className={activeFilter === filter.id ? "selected" : ""}
                    onClick={() => setActiveFilter(filter.id)}
                  >
                    {filter.label}
                  </button>
                ))}
              </div>

              <input
                className="search-input"
                type="search"
                placeholder="⌕  Görev ara..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>

            <div className="task-list">
              {visibleTasks.length ? (
                visibleTasks.map((task) => (
                  <article
                    className={`task-item ${task.completed ? "is-completed" : ""}`}
                    key={task.id}
                  >
                    <button
                      className={`task-check ${
                        task.completed ? "checked" : ""
                      }`}
                      onClick={() => toggleTask(task.id)}
                      aria-label="Görev durumunu değiştir"
                    >
                      {task.completed ? "✓" : ""}
                    </button>

                    <div className="task-main">
                      <div className="task-title">{task.title}</div>
                      <div className="task-meta">
                        <span className="task-subject">{task.subject}</span>
                        <span className="meta-dot">•</span>
                        <span>{formatDate(task.dueDate)}</span>
                      </div>
                      {task.notes && (
                        <div className="task-notes">{task.notes}</div>
                      )}
                    </div>

                    <span className={`priority priority-${task.priority}`}>
                      {task.priority}
                    </span>

                    <div className="task-actions">
                      <button
                        onClick={() => openEditTask(task)}
                        aria-label="Görevi düzenle"
                        title="Düzenle"
                      >
                        ✎
                      </button>
                      <button
                        onClick={() => deleteTask(task.id)}
                        aria-label="Görevi sil"
                        title="Sil"
                      >
                        ×
                      </button>
                    </div>
                  </article>
                ))
              ) : (
                <div className="empty-state">
                  <div className="empty-icon">✦</div>
                  <h3>Burada henüz görev yok</h3>
                  <p>Yeni bir görev ekleyerek çalışma planını oluşturmaya başla.</p>
                  <button className="primary-button" onClick={openNewTask}>
                    ＋ İlk görevini ekle
                  </button>
                </div>
              )}
            </div>

            <div className="task-footer">
              Toplam {tasks.length} görev <span>•</span> {completedCount} görev tamamlandı
            </div>
          </section>

          <aside className="right-column">
            <section className="panel weekly-panel">
              <div className="panel-heading compact-heading">
                <div>
                  <div className="eyebrow">GELİŞİMİNİ TAKİP ET</div>
                  <h2>Haftalık ilerleme</h2>
                </div>
                <span className="heading-icon">↗</span>
              </div>

              <div className="weekly-summary">
                <strong>{completedCount}</strong>
                <span> / {tasks.length} görev tamamlandı</span>
              </div>

              <div className="weekly-bars">
                {weekDays.map((day, index) => (
                  <div className="week-day" key={`${day.label}-${index}`}>
                    <div className="bar-track">
                      <div
                        className="bar-fill"
                        style={{
                          height: `${Math.max(
                            8,
                            (day.count / maxWeeklyCount) * 100
                          )}%`
                        }}
                      />
                    </div>
                    <span>{day.label}</span>
                  </div>
                ))}
              </div>

              <p className="weekly-caption">
                Küçük adımlar, büyük ilerlemeler.
              </p>
            </section>

            <section className="focus-card">
              <div className="focus-sparkle">✦</div>
              <div className="eyebrow">GÜNÜN HATIRLATMASI</div>
              <h3>Her şeyi bir günde bitirmek zorunda değilsin.</h3>
              <p>Önemli olan bugün kendin için küçük bir adım atmak.</p>
              <div className="focus-decoration">studyflow.</div>
            </section>

            <section className="panel subjects-panel">
              <div className="panel-heading compact-heading">
                <div>
                  <div className="eyebrow">ÇALIŞMA ALANLARIN</div>
                  <h2>Derslerin</h2>
                </div>
                <span className="heading-icon">▦</span>
              </div>

              {subjects.length ? (
                <div className="subject-summary">
                  {subjects.slice(0, 5).map((subject, index) => (
                    <div className="subject-summary-row" key={subject}>
                      <span className={`subject-dot dot-${index % 5}`} />
                      <span>{subject}</span>
                      <strong>
                        {tasks.filter((task) => task.subject === subject).length}
                      </strong>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="sidebar-empty">Görev ekledikçe derslerin burada görünecek.</p>
              )}
            </section>
          </aside>
        </div>

        <footer className="app-footer">
          <span>© {new Date().getFullYear()} StudyFlow</span>
          <span>Planla. Öğren. Geliş.</span>
        </footer>
      </main>

      {formOpen && (
        <div className="modal-backdrop" onClick={() => setFormOpen(false)}>
          <form
            className="task-modal"
            onClick={(event) => event.stopPropagation()}
            onSubmit={saveTask}
          >
            <div className="modal-heading">
              <div>
                <div className="eyebrow">GÖREV YÖNETİMİ</div>
                <h2>{editingId ? "Görevi düzenle" : "Yeni görev oluştur"}</h2>
                <p>Çalışma planına yeni bir adım ekle.</p>
              </div>
              <button
                type="button"
                className="modal-close"
                onClick={() => setFormOpen(false)}
              >
                ×
              </button>
            </div>

            <label>
              Görev adı
              <input
                autoFocus
                required
                value={formData.title}
                onChange={(event) =>
                  setFormData({ ...formData, title: event.target.value })
                }
                placeholder="Örn. Matematik konu tekrarı"
              />
            </label>

            <label>
              Ders / kategori
              <input
                required
                value={formData.subject}
                onChange={(event) =>
                  setFormData({ ...formData, subject: event.target.value })
                }
                placeholder="Örn. Matematik, Python, İngilizce"
              />
            </label>

            <div className="form-row">
              <label>
                Son tarih
                <input
                  type="date"
                  required
                  value={formData.dueDate}
                  onChange={(event) =>
                    setFormData({ ...formData, dueDate: event.target.value })
                  }
                />
              </label>

              <label>
                Öncelik
                <select
                  value={formData.priority}
                  onChange={(event) =>
                    setFormData({ ...formData, priority: event.target.value })
                  }
                >
                  <option>Düşük</option>
                  <option>Orta</option>
                  <option>Yüksek</option>
                </select>
              </label>
            </div>

            <label>
              Notlar (isteğe bağlı)
              <textarea
                rows="3"
                value={formData.notes}
                onChange={(event) =>
                  setFormData({ ...formData, notes: event.target.value })
                }
                placeholder="Bu görevle ilgili eklemek istediğin notlar..."
              />
            </label>

            <div className="modal-actions">
              <button
                type="button"
                className="secondary-button"
                onClick={() => setFormOpen(false)}
              >
                Vazgeç
              </button>
              <button type="submit" className="primary-button">
                {editingId ? "Değişiklikleri kaydet" : "Görevi oluştur"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export default App;
