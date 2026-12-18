import { memberXlsxToCsv } from "./member-xlsx";
import DashboardCharts from "./DashboardCharts";
import Evaluations from "./Evaluations";
import Phase4Reports from "./Phase4Reports";
import Training from "./Training";
import Participation from "./Participation";
import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  Users,
  Network,
  CalendarDays,
  LogOut,
  Search,
  Plus,
  RefreshCw,
  Menu,
  X,
  Activity,
  FileText,
  LockKeyhole,
  Download,
  UserCog,
  Pencil,
  Trash2,
  Droplet,
} from "lucide-react";

type User = {
  id: number;
  username: string;
  displayName: string;
  role: string;
  chiDoanId: number | null;
};
type Unit = {
  id: number;
  name: string;
  description?: string;
  member_count: number;
};
type Member = {
  hometown?: string | null;
  permanent_address?: string | null;
  service_rank_position?: string | null;
  police_join_date?: string | null;
  education_level?: string | null;
  political_level?: string | null;
  it_language?: string | null;
  party_join_date?: string | null;
  talents?: string | null;
  csnv_exam?: string | null;
  csnv_graduation?: string | null;
  csnv_aspiration?: string | null;

  id: number;
  blood_group: string | null;
  donation_count: number;
  member_code: string | null;
  full_name: string;
  date_of_birth: string | null;
  gender: string | null;
  unit_name: string | null;
  chi_doan_id: number | null;
  chi_doan_name: string | null;
  union_join_date: string | null;
  phone: string | null;
  email: string | null;
  position_name: string | null;
  bch_position?: string | null;
  notes: string | null;
  status: string;
};
const activityTypes = [
  "Chưa phân loại",
  "Sinh hoạt Đoàn",
  "Hoạt động phong trào",
  "Tình nguyện",
  "Công trình thanh niên",
  "Phần việc thanh niên",
  "Giáo dục chính trị",
  "Hiến máu tình nguyện",
  "Khác",
];
type ActivityItem = {
  activity_type?: string;
  id: number;
  title: string;
  event_date: string;
  end_date: string | null;
  location: string | null;
  organizer: string | null;
  participant_count: number;
  status: string;
  summary: string | null;
  chi_doan_id: number | null;
  chi_doan_name?: string | null;
  document_count?: number;
  review_status?: string;
  review_note?: string | null;
  submitted_at?: string | null;
  reviewed_at?: string | null;
};
const api = async (path: string, init: RequestInit = {}) => {
  const r = await fetch("/api" + path, {
    credentials: "same-origin",
    headers: { "Content-Type": "application/json", ...(init.headers || {}) },
    ...init,
  });
  if (path.includes(".csv") && r.ok) return r;
  const data = await r
    .json()
    .catch(() => ({ message: "Phản hồi không hợp lệ" }));
  if (!r.ok) throw new Error(data.message || "Có lỗi xảy ra");
  return data;
};
const roles: any = {
  admin: "Quản trị hệ thống",
  secretary: "Bí thư Đoàn cơ sở",
  unit_secretary: "Bí thư chi đoàn",
  member: "Đoàn viên",
};
export default function App() {
  const [user, setUser] = useState<User | null>(null),
    [loading, setLoading] = useState(true),
    [page, setPage] = useState("dashboard"),
    [mobile, setMobile] = useState(false),
    [error, setError] = useState(""),
    [selectedUnit, setSelectedUnit] = useState<number | null>(null),
    [historyMember, setHistoryMember] = useState<number | null>(null),
    [transferMember, setTransferMember] = useState<number | null>(null);
  useEffect(() => {
    api("/auth/me")
      .then((d: any) => setUser(d.user))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);
  const logout = async () => {
    try {
      await api("/auth/logout", { method: "POST" });
    } finally {
      setUser(null);
      setPage("dashboard");
    }
  };
  if (loading) return <div className="center">Đang tải hệ thống…</div>;
  if (!user) return <Login onLogin={setUser} />;
  const nav: any[] = [
    ["dashboard", "Tổng quan", LayoutDashboard],
    ["members", "Quản lý đoàn viên", Users],
    ["blood", "Ngân hàng máu", Droplet],
    ["units", "Quản lý chi đoàn", Network],
    ["activities", "Hoạt động Đoàn", CalendarDays],
    ["participation", "Quá trình sinh hoạt", Activity],
    ...(["admin", "secretary", "unit_secretary"].includes(user.role)
      ? [["training", "Rèn luyện đoàn viên", FileText]]
      : []),
    ...(["admin", "secretary", "unit_secretary"].includes(user.role)
      ? [["evaluations", "Đánh giá, xếp loại", FileText]]
      : []),
    ["reports", "Báo cáo – thống kê", FileText],
    ...(user.role === "admin"
      ? [["users", "Tài khoản hệ thống", UserCog]]
      : []),
  ];
  return (
    <div className="shell">
      <aside className={mobile ? "sidebar open" : "sidebar"}>
        <div className="brand">
          <div className="brand-mark">
            <img className="brand-image" src="/logo.jpg" alt="Logo Đoàn" />
          </div>
          <div>
            <b>QLĐV – CSCĐ</b>
            <small>QUẢN LÝ CÔNG TÁC ĐOÀN</small>
          </div>
          <button
            className="icon-btn mobile-close"
            onClick={() => setMobile(false)}
          >
            <X />
          </button>
        </div>
        <div className="side-label">KHÔNG GIAN LÀM VIỆC</div>
        <nav>
          {nav.map(([id, label, Icon]) => (
            <button
              key={id}
              className={page === id ? "nav-item active" : "nav-item"}
              onClick={() => {
                setPage(id);
                setHistoryMember(null);
                setTransferMember(null);
                setMobile(false);
                setError("");
              }}
            >
              <Icon size={17} />
              {label}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="user-mini">
            <div className="avatar">{user.displayName.slice(0, 1)}</div>
            <div>
              <b>{user.displayName}</b>
              <small>{roles[user.role] || user.role}</small>
            </div>
          </div>
          <button className="nav-item logout" onClick={logout}>
            <LogOut size={17} /> Đăng xuất
          </button>
        </div>
      </aside>
      <main className="main">
        <header className="topbar">
          <div>
            <button
              className="icon-btn mobile-menu"
              onClick={() => setMobile(true)}
            >
              <Menu />
            </button>
            <span>ĐOÀN CƠ SỞ PHÒNG CẢNH SÁT CƠ ĐỘNG</span>
          </div>
          <div className="top-right">
            <i className="status-dot" /> Hệ thống nội bộ{" "}
            <span className="avatar small-avatar">
              {user.displayName.slice(0, 1)}
            </span>
          </div>
        </header>
        <div className="content">
          {error && (
            <div className="alert">
              {error}
              <button onClick={() => setError("")}>×</button>
            </div>
          )}
          {page === "dashboard" ? (
            <Dashboard onNavigate={setPage} role={user.role} />
          ) : page === "members" ? (
            <Members
              role={user.role}
              chiDoanId={user.chiDoanId}
              selectedUnitId={selectedUnit}
              onSelectUnit={setSelectedUnit}
              onHistory={(id) => {
                setTransferMember(null);
                setHistoryMember(id);
                setPage("participation");
              }}
              onTransfer={(id) => {
                setHistoryMember(null);
                setTransferMember(id);
                setPage("participation");
              }}
            />
          ) : page === "blood" ? (
            <BloodBank role={user.role} />
          ) : page === "units" ? (
            <Units
              role={user.role}
              onViewMembers={(id) => {
                setSelectedUnit(id);
                setPage("members");
              }}
            />
          ) : page === "activities" ? (
            <Activities role={user.role} chiDoanId={user.chiDoanId} />
          ) : page === "participation" ? (
            <Participation
              api={api}
              role={user.role}
              initialMember={historyMember}
              initialTransfer={transferMember}
              onActivities={() => setPage("activities")}
            />
          ) : page === "training" ? (
            <Training api={api} role={user.role} />
          ) : page === "evaluations" ? (
            <Evaluations api={api} role={user.role} />
          ) : page === "reports" ? (
            <Reports role={user.role} />
          ) : page === "users" ? (
            <UsersAdmin />
          ) : (
            <Dashboard onNavigate={setPage} role={user.role} />
          )}
          <footer>QLĐV – CSCĐ</footer>
        </div>
      </main>
    </div>
  );
}
function Login({ onLogin }: { onLogin: (u: User) => void }) {
  const [username, setUsername] = useState(""),
    [password, setPassword] = useState(""),
    [showPassword, setShowPassword] = useState(false),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const d: any = await api("/auth/login", {
        method: "POST",
        body: JSON.stringify({ username, password }),
      });
      onLogin(d.user);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="login-page">
      <div className="login-card">
        <div className="brand-mark login-logo">
          <img className="brand-image" src="/logo.jpg" alt="Logo Đoàn" />
        </div>
        <div className="eyebrow">ĐOÀN CƠ SỞ PHÒNG CẢNH SÁT CƠ ĐỘNG</div>
        <h1>QLĐV – CSCĐ</h1>
        <p>Hệ thống quản lý đoàn viên và công tác Đoàn</p>
        {error && <div className="alert">{error}</div>}
        <form onSubmit={submit}>
          <label>Tên đăng nhập</label>
          <input
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoComplete="username"
            required
          />
          <label>Mật khẩu</label>
          <div className="login-password-wrap">
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
            />
            <button
              type="button"
              className="secondary password-toggle"
              aria-controls="login-password"
              aria-pressed={showPassword}
              onClick={() => setShowPassword((v) => !v)}
            >
              {showPassword ? "Ẩn" : "Hiện"}
            </button>
          </div>
          <button className="primary full" disabled={busy}>
            {busy ? "Đang xác thực…" : "Đăng nhập"}
          </button>
        </form>
        <div className="login-foot"></div>
      </div>
    </div>
  );
}
function Dashboard({
  onNavigate,
  role,
}: {
  onNavigate: (p: string) => void;
  role: string;
}) {
  const [s, setS] = useState<any>(null),
    [err, setErr] = useState("");
  const load = () =>
    api("/overview")
      .then(setS)
      .catch((e) => setErr(e.message));
  useEffect(() => {
    load();
  }, []);
  const cards = [
    ["Đoàn viên đang sinh hoạt", s?.members ?? "—", Users, "blue"],
    ["Chi đoàn trực thuộc", s?.chiDoans ?? "—", Network, "green"],
    ["Hoạt động đã ghi nhận", s?.activities ?? "—", Activity, "purple"],
    ["Hoạt động sắp tới", s?.upcoming ?? "—", CalendarDays, "orange"],
  ] as const;
  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow">DỮ LIỆU TỔNG HỢP</div>
          <h1>Tổng quan</h1>
          <p>Theo dõi tình hình tổ chức và hoạt động Đoàn.</p>
        </div>
        <button className="secondary" onClick={load}>
          <RefreshCw size={16} /> Làm mới
        </button>
      </div>
      {err && <div className="alert">{err}</div>}
      <div className="stats-grid">
        {cards.map(([label, value, Icon, color]) => (
          <button
            type="button"
            className="stat-card stat-card-button"
            key={label}
            onClick={() =>
              onNavigate(
                label === "Đoàn viên đang sinh hoạt"
                  ? "members"
                  : label === "Chi đoàn trực thuộc"
                    ? "units"
                    : "activities",
              )
            }
          >
            <div className={"stat-icon " + color}>
              <Icon size={20} />
            </div>
            <div className="stat-label">{label}</div>
            <div className="stat-value">{value}</div>
            <div className="stat-hint">Nhấn để xem chi tiết</div>
          </button>
        ))}
      </div>
      {["admin", "secretary", "unit_secretary"].includes(role) && (
        <DashboardCharts api={api} role={role} />
      )}
      <div className="panel recent-activities">
        <div className="recent-heading">
          <h2>5 hoạt động gần nhất</h2>
          <button
            className="secondary"
            onClick={() => onNavigate("activities")}
          >
            Xem hoạt động
          </button>
        </div>
        <div className="activity-list">
          {!s && !err && <p>Đang tải hoạt động…</p>}
          {s && !s.recentActivities?.length && <p>Chưa có hoạt động.</p>}
          {s?.recentActivities?.map((a: ActivityItem) => (
            <div className="activity-row" key={a.id}>
              <CalendarDays size={20} />
              <div className="activity-main">
                <b>{a.title}</b>
                <small>
                  {dateText(a.event_date)} ·{" "}
                  {a.chi_doan_name || "Chưa gán chi đoàn"}
                </small>
              </div>
              <span className="pill">{a.status}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="notice">
        <LockKeyhole size={18} />
        <div>
          <b>CSCD</b>
          <p>CSCD</p>
        </div>
      </div>
    </>
  );
}
const bloodGroups = [
  "",
  "A+",
  "A-",
  "B+",
  "B-",
  "AB+",
  "AB-",
  "O+",
  "O-",
  "A",
  "B",
  "AB",
  "O",
];
const emptyMember = {
  hometown: "",
  permanent_address: "",
  service_rank_position: "",
  police_join_date: "",
  education_level: "",
  political_level: "",
  it_language: "",
  party_join_date: "",
  talents: "",
  csnv_exam: "",
  csnv_graduation: "",
  csnv_aspiration: "",

  blood_group: "",
  member_code: "",
  full_name: "",
  date_of_birth: "",
  gender: "Nam",
  unit_name: "",
  chi_doan_id: "",
  union_join_date: "",
  phone: "",
  email: "",
  position_name: "",
  notes: "",
  status: "Đang sinh hoạt",
};
function Members({
  role,
  chiDoanId,
  selectedUnitId,
  onSelectUnit,
  onHistory,
  onTransfer,
}: {
  role: string;
  chiDoanId: number | null;
  selectedUnitId: number | null;
  onSelectUnit: (id: number | null) => void;
  onHistory: (id: number) => void;
  onTransfer: (id: number) => void;
}) {
  const [items, setItems] = useState<Member[]>([]),
    [units, setUnits] = useState<Unit[]>([]),
    [q, setQ] = useState(""),
    [modal, setModal] = useState(false),
    [editing, setEditing] = useState<number | null>(null),
    [form, setForm] = useState<any>(emptyMember),
    [msg, setMsg] = useState(""),
    [importing, setImporting] = useState(false);
  const canEdit = ["admin", "secretary", "unit_secretary"].includes(role);
  const load = () =>
    api(
      "/members?q=" +
        encodeURIComponent(q) +
        (selectedUnitId ? "&chi_doan_id=" + selectedUnitId : ""),
    )
      .then((d: any) => setItems(d.items))
      .catch((e) => setMsg(e.message));
  useEffect(() => {
    api("/chi-doans").then((d: any) => setUnits(d.items));
    if (role !== "admin" && chiDoanId) onSelectUnit(chiDoanId);
  }, []);
  useEffect(() => {
    const timer = window.setTimeout(() => load(), 250);
    return () => window.clearTimeout(timer);
  }, [selectedUnitId, q]);
  const exportMembers = async () => {
    try {
      const params = new URLSearchParams({ q });
      if (selectedUnitId) params.set("chi_doan_id", String(selectedUnitId));
      const response = await api("/reports/members.csv?" + params.toString());
      const url = URL.createObjectURL(await response.blob());
      const a = document.createElement("a");
      a.href = url;
      a.download = "danh-sach-doan-vien.csv";
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (e) {
      setMsg((e as Error).message);
    }
  };
  const open = (m?: Member) => {
    setEditing(m?.id ?? null);
    setForm(
      m
        ? {
            ...m,
            date_of_birth: dateVal(m.date_of_birth),
            union_join_date: dateVal(m.union_join_date),
            police_join_date: dateVal(m.police_join_date),
            party_join_date: dateVal(m.party_join_date),
            chi_doan_id: m.chi_doan_id ? String(m.chi_doan_id) : "",
          }
        : {
            ...emptyMember,
            chi_doan_id:
              role !== "admin" && chiDoanId
                ? String(chiDoanId)
                : selectedUnitId
                  ? String(selectedUnitId)
                  : "",
          },
    );
    setModal(true);
  };
  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const body = {
        full_name: form.full_name,
        hometown: form.hometown || null,
        permanent_address: form.permanent_address || null,
        service_rank_position: form.service_rank_position || null,
        police_join_date: form.police_join_date || null,
        education_level: form.education_level || null,
        political_level: form.political_level || null,
        it_language: form.it_language || null,
        party_join_date: form.party_join_date || null,
        talents: form.talents || null,
        csnv_exam: form.csnv_exam || null,
        csnv_graduation: form.csnv_graduation || null,
        csnv_aspiration: form.csnv_aspiration || null,

        union_join_date: form.union_join_date || null,
        ...(editing ? {} : { position_name: "Đoàn viên" }),
        phone: form.phone || null,
        ...(editing ? {} : { status: form.status || "Đang sinh hoạt" }),
        date_of_birth: form.date_of_birth,
        blood_group: form.blood_group,
        chi_doan_id: form.chi_doan_id ? Number(form.chi_doan_id) : null,
      };
      await api("/members" + (editing ? "/" + editing : ""), {
        method: editing ? "PUT" : "POST",
        body: JSON.stringify(body),
      });
      setModal(false);
      setMsg(editing ? "Đã cập nhật hồ sơ." : "Đã thêm hồ sơ đoàn viên.");
      load();
    } catch (e) {
      setMsg((e as Error).message);
      alert((e as Error).message);
    }
  };
  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow">HỒ SƠ TỔ CHỨC</div>
          <h1>Quản lý đoàn viên</h1>
          <p>
            Tra cứu, cập nhật và theo dõi hồ sơ đoàn viên theo mẫu PK02. Cuộn
            ngang để xem các trường chi tiết.
          </p>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button className="secondary" onClick={exportMembers}>
            <Download size={16} /> Xuất danh sách
          </button>
          {canEdit && (
            <>
              <a className="secondary" href="/mau-doan-vien.xlsx" download>
                Tải mẫu Excel
              </a>
              <label className="secondary" style={{ cursor: "pointer" }}>
                {importing ? "Đang nhập…" : "Nhập danh sách"}
                <input
                  type="file"
                  accept=".csv,.xlsx"
                  disabled={importing}
                  style={{ display: "none" }}
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    e.target.value = "";
                    if (!file) return;
                    setImporting(true);
                    try {
                      const rows = parseMemberCsv(
                        file.name.toLowerCase().endsWith(".xlsx")
                          ? await memberXlsxToCsv(file)
                          : await file.text(),
                      );
                      if (!rows.length)
                        throw new Error("File chưa có dữ liệu đoàn viên.");
                      const phoneWarning = rows.some(
                        (r) => r.phone && /^\d{1,9}$/.test(r.phone),
                      )
                        ? "\nLưu ý: Có SĐT dưới 10 chữ số. Kiểm tra số 0 đầu trước khi nhập; hệ thống không tự sửa số điện thoại."
                        : "";
                      if (
                        !confirm(
                          `Nhập ${rows.length} đoàn viên?${phoneWarning}`,
                        )
                      )
                        return;
                      const result = await api("/members/import", {
                        method: "POST",
                        body: JSON.stringify({ rows }),
                      });
                      setMsg(
                        `Đã thêm ${result.added}, bỏ qua ${result.skipped} hồ sơ trùng.`,
                      );
                      load();
                    } catch (err) {
                      setMsg((err as Error).message);
                    } finally {
                      setImporting(false);
                    }
                  }}
                />
              </label>
              <button className="primary" onClick={() => open()}>
                <Plus size={17} /> Thêm đoàn viên
              </button>
            </>
          )}
        </div>
      </div>
      {msg && (
        <div className="alert">
          {msg}
          <button onClick={() => setMsg("")}>×</button>
        </div>
      )}
      <div className="panel">
        <div className="toolbar">
          <select
            className="member-unit-filter"
            value={selectedUnitId || ""}
            onChange={(e) =>
              onSelectUnit(e.target.value ? Number(e.target.value) : null)
            }
          >
            {role === "admin" && <option value="">Tất cả chi đoàn</option>}
            {units.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name}
              </option>
            ))}
          </select>
          <div className="search">
            <Search size={17} />
            <input
              placeholder="Tìm theo họ tên…"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && load()}
            />
          </div>
          <button className="secondary" onClick={load}>
            Tìm kiếm
          </button>
        </div>
        <div className="table-wrap">
          <table className="member-profile-table">
            <thead>
              <tr>
                {[
                  "STT",
                  "Họ và tên",
                  "Ngày sinh",
                  "Quê quán",
                  "HKTT",
                  "Cấp bậc - Chức vụ",
                  "Ngày vào CAND",
                  "Trình độ học vấn",
                  "Chính trị",
                  "Tin học/Ngoại ngữ",
                ].map((h) => (
                  <th key={h} rowSpan={2}>
                    {h}
                  </th>
                ))}
                <th colSpan={2}>Ngày vào</th>
                <th rowSpan={2}>Nhóm máu</th>
                <th rowSpan={2}>Năng khiếu</th>
                <th rowSpan={2}>SĐT</th>
                <th colSpan={3}>Đối với Đoàn viên CSNV</th>
                <th rowSpan={2}>Chi đoàn</th>
                <th rowSpan={2}>Chức vụ Đoàn (BCH)</th>
                <th rowSpan={2}>Trạng thái</th>
                {canEdit && (
                  <th rowSpan={2} className="member-actions">
                    Thao tác
                  </th>
                )}
              </tr>
              <tr>
                <th>Đảng</th>
                <th>Đoàn</th>
                <th>Thi THPT/VB2</th>
                <th>xét CN</th>
                <th>
                  Nguyện vọng sau khi hoàn thành NVQS (học gì hoặc làm nghề gì)
                </th>
              </tr>
            </thead>
            <tbody>
              {items.map((m, index) => (
                <tr key={m.id}>
                  <td>{index + 1}</td>
                  <td>
                    <b>{memberText(m.full_name)}</b>
                  </td>
                  <td>{memberDateText(m.date_of_birth)}</td>
                  <td>{memberText(m.hometown)}</td>
                  <td>{memberText(m.permanent_address)}</td>
                  <td>{memberText(m.service_rank_position)}</td>
                  <td>{memberDateText(m.police_join_date)}</td>
                  <td>{memberText(m.education_level)}</td>
                  <td>{memberText(m.political_level)}</td>
                  <td>{memberText(m.it_language)}</td>
                  <td>{memberDateText(m.party_join_date)}</td>
                  <td>{memberDateText(m.union_join_date)}</td>
                  <td>{memberText(m.blood_group)}</td>
                  <td>{memberText(m.talents)}</td>
                  <td>{memberText(m.phone)}</td>
                  <td>{memberText(m.csnv_exam)}</td>
                  <td>{memberText(m.csnv_graduation)}</td>
                  <td>{memberText(m.csnv_aspiration)}</td>
                  <td>{memberText(m.chi_doan_name)}</td>
                  <td>{m.position_name || "Đoàn viên"}</td>
                  <td>{memberText(m.status)}</td>
                  {canEdit && (
                    <td className="member-actions">
                      <button
                        className="icon-btn"
                        title="Sửa"
                        onClick={() => open(m)}
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        className="secondary"
                        onClick={() => onHistory(m.id)}
                      >
                        Lịch sử
                      </button>
                    </td>
                  )}
                </tr>
              ))}
              {!items.length && (
                <tr>
                  <td colSpan={canEdit ? 22 : 21} className="empty">
                    Chưa có dữ liệu đoàn viên.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="table-foot">{items.length} kết quả</div>
      </div>
      {modal && (
        <div className="modal-backdrop">
          <form className="modal member-profile-modal" onSubmit={save}>
            <div className="modal-head">
              <h2>{editing ? "Cập nhật hồ sơ" : "Thêm đoàn viên"}</h2>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setModal(false)}
              >
                ×
              </button>
            </div>
            <div className="form-grid">
              {field("Họ và tên *", "full_name", true)}
              {field("Ngày sinh", "date_of_birth", false, "date")}
              {field("Quê quán", "hometown")}
              {field("HKTT", "permanent_address")}
              {field("Cấp bậc - Chức vụ", "service_rank_position")}
              {field("Ngày vào CAND", "police_join_date", false, "date")}
              {field("Trình độ học vấn", "education_level")}
              {field("Chính trị", "political_level")}
              {field("Tin học/Ngoại ngữ", "it_language")}
              {field("Ngày vào Đảng", "party_join_date", false, "date")}
              {field("Ngày vào Đoàn", "union_join_date", false, "date")}
              {selectField("Nhóm máu", "blood_group", bloodGroups)}
              {field("Năng khiếu", "talents")}
              {field("SĐT", "phone")}
              <h3 className="member-section-heading">
                Đối với đoàn viên CSNV (không bắt buộc)
              </h3>
              {field("Thi THPT/VB2", "csnv_exam")}
              {field("xét CN", "csnv_graduation")}
              {field(
                "Nguyện vọng sau khi hoàn thành NVQS (học gì hoặc làm nghề gì)",
                "csnv_aspiration",
              )}
              <h3 className="member-section-heading">Thông tin quản lý Đoàn</h3>
              <div>
                <label>Chức vụ Đoàn (theo BCH)</label>
                <input
                  value={form.bch_position || form.position_name || "Đoàn viên"}
                  readOnly
                />
                <small>Thay đổi chức vụ tại Ban Chấp hành.</small>
              </div>
              {editing ? (
                <div>
                  <label>Trạng thái sinh hoạt</label>
                  <input readOnly value={form.status || ""} />
                  {["admin", "secretary", "unit_secretary"].includes(role) && (
                    <button
                      type="button"
                      className="secondary"
                      style={{ marginTop: 8 }}
                      disabled={form.status !== "Đang sinh hoạt"}
                      onClick={() => {
                        if (
                          confirm(
                            "Mở chuyển chi đoàn? Các chỉnh sửa chưa lưu sẽ bị bỏ qua.",
                          )
                        )
                          onTransfer(editing);
                      }}
                    >
                      {role === "admin"
                        ? "Chuyển chi đoàn"
                        : "Yêu cầu chuyển chi đoàn"}
                    </button>
                  )}
                </div>
              ) : (
                selectField("Trạng thái", "status", [
                  "Đang sinh hoạt",
                  "Chuyển sinh hoạt",
                ])
              )}
              <div>
                <label>Chi đoàn</label>
                <select
                  disabled={role !== "admin" || !!editing}
                  value={form.chi_doan_id}
                  onChange={(e) =>
                    setForm({ ...form, chi_doan_id: e.target.value })
                  }
                >
                  <option value="">Chưa phân chi đoàn</option>
                  {units.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="modal-actions">
              <button
                type="button"
                className="secondary"
                onClick={() => setModal(false)}
              >
                Hủy
              </button>
              <button className="primary">Lưu hồ sơ</button>
            </div>
          </form>
        </div>
      )}
    </>
  );
  function field(label: string, key: string, required = false, type = "text") {
    return (
      <div>
        <label>{label}</label>
        {[
          "hometown",
          "permanent_address",
          "csnv_aspiration",
          "talents",
        ].includes(key) ? (
          <textarea
            rows={2}
            value={form[key] || ""}
            onChange={(e) => setForm({ ...form, [key]: e.target.value })}
          />
        ) : (
          <input
            type={type}
            required={required}
            value={form[key] || ""}
            onChange={(e) => setForm({ ...form, [key]: e.target.value })}
          />
        )}
      </div>
    );
  }
  function selectField(label: string, key: string, opts: string[]) {
    return (
      <div>
        <label>{label}</label>
        <select
          value={form[key] || ""}
          onChange={(e) => setForm({ ...form, [key]: e.target.value })}
        >
          {opts.map((o) => (
            <option key={o} value={o}>
              {o || "Chưa rõ"}
            </option>
          ))}
        </select>
      </div>
    );
  }
}
function Units({
  role,
  onViewMembers,
}: {
  role: string;
  onViewMembers: (id: number) => void;
}) {
  const [items, setItems] = useState<Unit[]>([]),
    [name, setName] = useState(""),
    [description, setDescription] = useState(""),
    [msg, setMsg] = useState("");
  const canEdit = role === "admin";
  const [selected, setSelected] = useState<Unit | null>(null);
  const [editingUnit, setEditingUnit] = useState<number | null>(null);
  const load = () =>
    api("/chi-doans")
      .then((d: any) => setItems(d.items))
      .catch((e) => setMsg(e.message));
  useEffect(() => {
    load();
  }, []);
  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api("/chi-doans" + (editingUnit ? "/" + editingUnit : ""), {
        method: editingUnit ? "PUT" : "POST",
        body: JSON.stringify({ name, description }),
      });
      setName("");
      setDescription("");
      setMsg(editingUnit ? "Đã cập nhật chi đoàn." : "Đã thêm chi đoàn.");
      setEditingUnit(null);
      load();
    } catch (e) {
      setMsg((e as Error).message);
    }
  };
  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow">CƠ CẤU TỔ CHỨC</div>
          <h1>Quản lý chi đoàn</h1>
          <p>Danh sách chi đoàn trực thuộc và số lượng đoàn viên.</p>
        </div>
      </div>
      {msg && <div className="alert">{msg}</div>}
      {selected && (
        <ExecutivePanel
          key={selected.id}
          unit={selected}
          canEdit={canEdit}
          close={() => setSelected(null)}
        />
      )}
      <div className="panel">
        {canEdit && (
          <form className="inline-form" onSubmit={add}>
            <input
              placeholder="Tên chi đoàn mới…"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
            <input
              placeholder="Mô tả (không bắt buộc)"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
            <button className="primary">
              <Plus size={16} />{" "}
              {editingUnit ? "Lưu chi đoàn" : "Thêm chi đoàn"}
            </button>
            {editingUnit && (
              <button
                type="button"
                className="secondary"
                onClick={() => {
                  setEditingUnit(null);
                  setName("");
                  setDescription("");
                }}
              >
                Hủy sửa
              </button>
            )}
          </form>
        )}
        <div className="unit-list">
          {items.map((x) => (
            <div className="unit-row" key={x.id}>
              <div className="unit-icon">
                <Network />
              </div>
              <div className="unit-main">
                <b>{x.name}</b>
                <small>{x.description || "Chi đoàn trực thuộc"}</small>
              </div>
              <span className="pill">{x.member_count} đoàn viên</span>
              <button
                type="button"
                className="secondary"
                onClick={() => onViewMembers(x.id)}
              >
                Đoàn viên
              </button>
              {/* <button
                type="button"
                className="secondary"
                onClick={() => setSelected(x)}
              >
                Ban Chấp hành
              </button> */}
              {canEdit && (
                <button
                  type="button"
                  className="icon-btn"
                  title="Sửa chi đoàn"
                  onClick={() => {
                    setEditingUnit(x.id);
                    setName(x.name);
                    setDescription(x.description || "");
                  }}
                >
                  <Pencil size={15} />
                </button>
              )}
            </div>
          ))}
          {!items.length && <div className="empty">Chưa có chi đoàn.</div>}
        </div>
      </div>
    </>
  );
}
function Activities({
  role,
  chiDoanId,
}: {
  role: string;
  chiDoanId: number | null;
}) {
  const [items, setItems] = useState<ActivityItem[]>([]),
    [units, setUnits] = useState<Unit[]>([]),
    [msg, setMsg] = useState(""),
    [modal, setModal] = useState(false),
    [editing, setEditing] = useState<ActivityItem | null>(null),
    [file, setFile] = useState<File | null>(null),
    [docs, setDocs] = useState<any[]>([]),
    [tab, setTab] = useState<
      | "planned"
      | "postponed"
      | "active"
      | "pending"
      | "revision"
      | "completed"
      | "all"
    >("planned"),
    [unitFilter, setUnitFilter] = useState(""),
    [typeFilter, setTypeFilter] = useState("");
  const [form, setForm] = useState<any>({
    title: "",
    activity_type: "Chưa phân loại",
    event_date: "",
    end_date: "",
    location: "",
    organizer: "",
    participant_count: 0,
    status: "Dự kiến",
    summary: "",
    chi_doan_id: "",
  });
  const [assignmentMode, setAssignmentMode] = useState<"common" | "separate">(
    "common",
  );
  const [selectedUnits, setSelectedUnits] = useState<number[]>([]);
  const [unitDetails, setUnitDetails] = useState<
    Record<number, { title?: string; summary?: string }>
  >({});
  const [saving, setSaving] = useState(false);
  const isAdmin = role === "admin",
    isUnit = role === "unit_secretary";
  const locked = (a: ActivityItem) => a?.review_status === "Đã xác nhận";
  const assignedToMe = (a?: ActivityItem | null) =>
    !!a && Number(a.chi_doan_id) === Number(chiDoanId);
  const canUnitEdit = (a?: ActivityItem | null) =>
    isUnit && assignedToMe(a) && a?.review_status !== "Đã xác nhận";
  const load = () =>
    api("/activities")
      .then((d: any) => setItems(d.items))
      .catch((e) => setMsg(e.message));
  useEffect(() => {
    load();
    api("/chi-doans")
      .then((d: any) => {
        setUnits(d.items);
        if (role !== "admin" && chiDoanId) setUnitFilter(String(chiDoanId));
      })
      .catch(() => {});
  }, []);
  const open = (a?: ActivityItem) => {
    setEditing(a || null);
    setMsg("");
    setAssignmentMode("common");
    setSelectedUnits([]);
    setUnitDetails({});
    setForm(
      a
        ? {
            ...a,
            event_date: dateVal(a.event_date),
            end_date: dateVal(a.end_date),
          }
        : {
            title: "",
            activity_type: "Chưa phân loại",
            event_date: "",
            end_date: "",
            location: "",
            organizer: "",
            participant_count: 0,
            status: "Dự kiến",
            summary: "",
            chi_doan_id: "",
          },
    );
    setFile(null);
    setDocs([]);
    if (a)
      api("/activities/" + a.id + "/documents")
        .then((d: any) => setDocs(d.items))
        .catch((e) => setMsg(e.message));
    setModal(true);
  };
  const mimeFor = (f: File) => {
    if (f.type) return f.type;
    const ext = f.name.toLowerCase().split(".").pop();
    return (
      (
        {
          pdf: "application/pdf",
          doc: "application/msword",
          docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
          xls: "application/vnd.ms-excel",
          xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
          png: "image/png",
          jpg: "image/jpeg",
          jpeg: "image/jpeg",
        } as any
      )[ext || ""] || "application/octet-stream"
    );
  };
  const upload = async (id: number) => {
    if (!file) return;
    const bytes = new Uint8Array(await file.arrayBuffer());
    let binary = "";
    for (let i = 0; i < bytes.length; i += 0x8000)
      binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
    await api("/activities/" + id + "/documents", {
      method: "POST",
      body: JSON.stringify({
        file_name: file.name,
        mime_type: mimeFor(file),
        data_base64: btoa(binary),
      }),
    });
  };
  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    setMsg("");
    try {
      if (isAdmin) {
        const body = {
          ...form,
          participant_count: Number(form.participant_count),
          chi_doan_id: form.chi_doan_id ? Number(form.chi_doan_id) : null,
        };
        const targetUnits =
          assignmentMode === "common"
            ? units.map((u) => Number(u.id))
            : selectedUnits;
        if (!editing && !targetUnits.length)
          throw new Error(
            "Không có chi đoàn nhận hoạt động. Kiểm tra danh sách chi đoàn.",
          );
        const payload = editing
          ? body
          : {
              assignments: targetUnits.map((id) => ({
                ...body,
                ...(assignmentMode === "separate" ? unitDetails[id] : {}),
                chi_doan_id: id,
              })),
            };
        const saved: any = await api(
          "/activities" + (editing ? "/" + editing.id : ""),
          { method: editing ? "PUT" : "POST", body: JSON.stringify(payload) },
        );
        if (file) {
          try {
            for (const id of editing ? [editing.id] : saved.ids || [saved.id])
              await upload(id);
          } catch (e) {
            setModal(false);
            load();
            throw new Error(
              "Đã lưu hoạt động, nhưng tải tài liệu chưa hoàn tất. Mở từng hoạt động để bổ sung tệp. " +
                (e as Error).message,
            );
          }
        }
      } else if (isUnit && editing) {
        if (!assignedToMe(editing))
          throw new Error(
            "Hoạt động được giao cho chi đoàn khác. Bạn chỉ có quyền xem.",
          );
        if (locked(editing))
          throw new Error(
            "Hoạt động đã được xác nhận hoàn thành, chi đoàn không thể chỉnh sửa.",
          );
        if (file) await upload(editing.id);
        const body = {
          ...editing,
          ...form,
          participant_count: Number(form.participant_count),
          chi_doan_id: chiDoanId,
        };
        await api("/activities/" + editing.id, {
          method: "PUT",
          body: JSON.stringify(body),
        });
      }
      if (isAdmin) {
        if (unitFilter && String(form.chi_doan_id) !== unitFilter)
          setUnitFilter("");
        if (form.status === "Dự kiến") setTab("planned");
        else if (form.status === "Tạm hoãn") setTab("postponed");
        else if (editing?.review_status === "Chờ xác nhận") setTab("pending");
        else if (editing?.review_status === "Yêu cầu bổ sung")
          setTab("revision");
        else setTab(form.status === "Hoàn thành" ? "completed" : "active");
      } else if (isUnit) setTab("pending");
      setModal(false);
      setMsg(
        isUnit
          ? "Đã gửi kết quả hoạt động và tài liệu để Đoàn cơ sở xác nhận."
          : "Đã lưu hoạt động.",
      );
      load();
    } catch (e) {
      setMsg((e as Error).message);
    } finally {
      setSaving(false);
    }
  };
  const review = async (
    id: number,
    decision: "Đã xác nhận" | "Yêu cầu bổ sung",
  ) => {
    const note =
      decision === "Yêu cầu bổ sung"
        ? prompt("Nhập nội dung yêu cầu bổ sung:") || "Vui lòng bổ sung hồ sơ."
        : "";
    try {
      await api("/activities/" + id + "/review", {
        method: "POST",
        body: JSON.stringify({ decision, note }),
      });
      setMsg(
        decision === "Đã xác nhận"
          ? "Đã xác nhận hoạt động."
          : "Đã gửi yêu cầu bổ sung.",
      );
      load();
    } catch (e) {
      setMsg((e as Error).message);
    }
  };
  const reopen = async (id: number) => {
    if (
      !confirm(
        "Mở lại hoạt động này? Chi đoàn sẽ được phép cập nhật và gửi báo cáo lại.",
      )
    )
      return;
    try {
      await api("/activities/" + id + "/reopen", { method: "POST" });
      setMsg("Đã mở lại hoạt động.");
      load();
    } catch (e) {
      setMsg((e as Error).message);
    }
  };
  const downloadDoc = async (a: ActivityItem, d: any) => {
    try {
      const r = await fetch("/api/activities/" + a.id + "/documents/" + d.id, {
        credentials: "same-origin",
      });
      if (!r.ok) throw new Error("Không tải được tệp.");
      const blob = await r.blob(),
        url = URL.createObjectURL(blob),
        link = document.createElement("a");
      link.href = url;
      link.download = d.file_name;
      link.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      setMsg((e as Error).message);
    }
  };
  const remove = async (id: number) => {
    if (!confirm("Bạn chắc chắn muốn xóa hoạt động này?")) return;
    try {
      await api("/activities/" + id, { method: "DELETE" });
      load();
    } catch (e) {
      setMsg((e as Error).message);
    }
  };
  const isPending = (a: ActivityItem) => a.review_status === "Chờ xác nhận";
  const needsRevision = (a: ActivityItem) =>
    a.review_status === "Yêu cầu bổ sung";
  const isCompleted = (a: ActivityItem) =>
    a.status === "Hoàn thành" && !isPending(a) && !needsRevision(a);
  const isActive = (a: ActivityItem) => a.status === "Đang thực hiện";
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const isDueSoon = (a: ActivityItem) =>
    a.status === "Đang thực hiện" &&
    !!a.end_date &&
    (() => {
      const end = new Date(dateVal(a.end_date) + "T00:00:00");
      const days = Math.ceil((end.getTime() - today.getTime()) / 86400000);
      return days >= 0 && days <= 3;
    })();
  const isOverdue = (a: ActivityItem) =>
    a.status === "Đang thực hiện" &&
    !!a.end_date &&
    new Date(dateVal(a.end_date) + "T00:00:00") < today;
  const scopedItems = items.filter(
    (a) =>
      (!isAdmin || !unitFilter || String(a.chi_doan_id || "") === unitFilter) &&
      (!typeFilter || (a.activity_type || "Chưa phân loại") === typeFilter),
  );
  const matchesTab = (a: ActivityItem, id: string) => {
    switch (id) {
      case "all":
        return true;
      case "planned":
        return a.status === "Dự kiến";
      case "postponed":
        return a.status === "Tạm hoãn";
      case "completed":
        return isCompleted(a);
      case "pending":
        return isPending(a);
      case "revision":
        return needsRevision(a);
      default:
        return isActive(a);
    }
  };
  const filtered = scopedItems.filter((a) => matchesTab(a, tab));
  const tabs: [typeof tab, string][] = [
    ["planned", "Dự kiến"],
    ["postponed", "Tạm hoãn"],
    ["active", "Đang thực hiện"],
    ["pending", "Chờ xác nhận"],
    ["revision", "Yêu cầu bổ sung"],
    ["completed", "Hoàn thành"],
  ];
  if (isAdmin) tabs.push(["all", "Tất cả"]);
  const tabCount = (id: string) =>
    scopedItems.filter((a) => matchesTab(a, id)).length;
  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow">PHONG TRÀO THANH NIÊN</div>
          <h1>Hoạt động Đoàn</h1>
          <p>
            {isAdmin
              ? "Giao hoạt động cho chi đoàn, theo dõi hồ sơ và xác nhận kết quả."
              : "Tiếp nhận hoạt động được giao, cập nhật kết quả và gửi tài liệu để Đoàn cơ sở xác nhận."}
          </p>
        </div>
        {isAdmin && (
          <button className="primary" onClick={() => open()}>
            <Plus size={16} /> Giao hoạt động
          </button>
        )}
      </div>
      <div className="toolbar">
        <label>Loại hoạt động</label>
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
        >
          <option value="">Tất cả loại</option>
          {activityTypes.map((v) => (
            <option key={v}>{v}</option>
          ))}
        </select>
      </div>
      {msg && (
        <div className="alert">
          {msg}
          <button onClick={() => setMsg("")}>×</button>
        </div>
      )}
      {isAdmin && (
        <div className="toolbar activity-unit-toolbar">
          <label htmlFor="activity-unit-filter">Lọc riêng theo chi đoàn:</label>
          <select
            id="activity-unit-filter"
            value={unitFilter}
            onChange={(e) => setUnitFilter(e.target.value)}
          >
            <option value="">Tất cả chi đoàn</option>
            {units.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name}
              </option>
            ))}
          </select>
          <small>
            Chỉ Admin được lọc và xem hoạt động của tất cả chi đoàn.
          </small>
        </div>
      )}
      <div className="activity-tabs">
        {tabs.map(([id, label]) => (
          <button
            key={id}
            className={
              (tab === id ? "active " : "") +
              (id === "active" ? "tab-active-warning" : "")
            }
            onClick={() => setTab(id)}
          >
            {label}
            <span>{tabCount(id)}</span>
          </button>
        ))}
      </div>
      <div className="panel">
        <div className="activity-list">
          {filtered.map((a) => (
            <div
              className={
                "activity-row " +
                (isOverdue(a)
                  ? "activity-overdue"
                  : isDueSoon(a)
                    ? "activity-due-soon"
                    : "")
              }
              key={a.id}
            >
              <div className="date-tile">
                <b>{new Date(a.event_date).getUTCDate()}</b>
                <small>THÁNG {new Date(a.event_date).getUTCMonth() + 1}</small>
              </div>
              <div className="activity-main">
                <b>{a.title}</b>
                <div>
                  <small>{a.activity_type || "Chưa phân loại"}</small>
                </div>
                <small>
                  {dateText(a.event_date)}
                  {a.end_date ? " – " + dateText(a.end_date) : ""} ·{" "}
                  {a.chi_doan_name || "Chưa gán chi đoàn"} ·{" "}
                  {a.participant_count || 0} người tham gia
                </small>
                <small>
                  Tiến độ: {a.status} · Hồ sơ:{" "}
                  {a.review_status || "Chờ chi đoàn thực hiện"}
                </small>
              </div>
              <span className="pill">
                {isOverdue(a)
                  ? "Quá hạn"
                  : isDueSoon(a)
                    ? "Sắp hết hạn"
                    : a.review_status === "Yêu cầu bổ sung"
                      ? "Yêu cầu bổ sung"
                      : a.review_status === "Đã xác nhận"
                        ? "Báo cáo đã xác nhận"
                        : a.status}
              </span>
              <button
                className="icon-btn"
                title={isAdmin ? "Xem / cập nhật" : "Xem / báo cáo kết quả"}
                onClick={() => open(a)}
              >
                <Pencil size={15} />
              </button>
              {isAdmin && (
                <>
                  {a.review_status === "Chờ xác nhận" && (
                    <>
                      <button
                        className="secondary"
                        onClick={() => review(a.id, "Đã xác nhận")}
                      >
                        Xác nhận
                      </button>
                      <button
                        className="secondary"
                        onClick={() => review(a.id, "Yêu cầu bổ sung")}
                      >
                        Yêu cầu bổ sung
                      </button>
                    </>
                  )}
                  <button
                    className="icon-btn"
                    title="Xóa"
                    onClick={() => remove(a.id)}
                  >
                    <Trash2 size={15} />
                  </button>
                </>
              )}
            </div>
          ))}
          {!filtered.length && (
            <div className="empty">Không có hoạt động trong mục này.</div>
          )}
        </div>
      </div>
      {modal && (
        <div className="modal-backdrop">
          <form className="modal" onSubmit={save}>
            <div className="modal-head">
              <h2>
                {isAdmin
                  ? "Chi tiết / cập nhật hoạt động"
                  : "Báo cáo kết quả hoạt động"}
              </h2>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setModal(false)}
              >
                ×
              </button>
            </div>
            {msg && (
              <div className="notice compact-notice" role="status">
                {msg}
              </div>
            )}
            {isUnit && !assignedToMe(editing) && (
              <div className="notice compact-notice">
                Hoạt động này được giao cho chi đoàn khác. Bạn có thể xem nội
                dung và tải tài liệu, nhưng không thể cập nhật.
              </div>
            )}
            {locked(editing as ActivityItem) && isUnit && (
              <div className="notice compact-notice">
                Hoạt động đã được Đoàn cơ sở xác nhận hoàn thành. Chi đoàn chỉ
                được xem thông tin và tài liệu.
              </div>
            )}
            <div className="form-grid">
              <div>
                <label>Loại hoạt động</label>
                <select
                  disabled={!isAdmin}
                  value={form.activity_type || "Chưa phân loại"}
                  onChange={(e) =>
                    setForm({ ...form, activity_type: e.target.value })
                  }
                >
                  {activityTypes.map((v) => (
                    <option key={v}>{v}</option>
                  ))}
                </select>
              </div>
              <div className="wide-field">
                <label>
                  {isAdmin && !editing && assignmentMode === "separate"
                    ? "Tên hoạt động mặc định"
                    : "Tên hoạt động"}
                </label>
                <input
                  value={form.title || ""}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  disabled={!isAdmin}
                  required={!!editing || assignmentMode === "common"}
                />
              </div>
              <div>
                <label>Ngày bắt đầu</label>
                <input
                  type="date"
                  value={form.event_date || ""}
                  onChange={(e) =>
                    setForm({ ...form, event_date: e.target.value })
                  }
                  disabled={!isAdmin}
                  required
                />
              </div>
              <div>
                <label>
                  Ngày kết thúc {form.status === "Hoàn thành" ? "*" : ""}
                </label>
                <input
                  type="date"
                  value={form.end_date || ""}
                  onChange={(e) =>
                    setForm({ ...form, end_date: e.target.value })
                  }
                  disabled={!isAdmin}
                  required
                />
              </div>
              <div>
                <label>Địa điểm</label>
                <input
                  value={form.location || ""}
                  onChange={(e) =>
                    setForm({ ...form, location: e.target.value })
                  }
                  disabled={!isAdmin && !canUnitEdit(editing)}
                />
              </div>
              <div>
                <label>Đơn vị chủ trì</label>
                <input
                  value={form.organizer || ""}
                  onChange={(e) =>
                    setForm({ ...form, organizer: e.target.value })
                  }
                  disabled={!isAdmin && !canUnitEdit(editing)}
                />
              </div>
              <div>
                <label>Số người tham gia</label>
                <input
                  type="number"
                  min="0"
                  value={form.participant_count ?? 0}
                  onChange={(e) =>
                    setForm({ ...form, participant_count: e.target.value })
                  }
                  disabled={!isAdmin && !canUnitEdit(editing)}
                />
              </div>
              {isAdmin && !editing && (
                <div className="wide-field">
                  <label>Hình thức giao hoạt động</label>
                  <select
                    value={assignmentMode}
                    onChange={(e) =>
                      setAssignmentMode(e.target.value as "common" | "separate")
                    }
                  >
                    <option value="common">Giao chung — tất cả Chi đoàn</option>
                    <option value="separate">
                      Giao riêng — nội dung riêng từng Chi đoàn
                    </option>
                  </select>
                  {assignmentMode === "separate" && (
                    <>
                      <label>
                        Chi đoàn nhận hoạt động ({selectedUnits.length})
                      </label>
                      <div className="toolbar">
                        <button
                          type="button"
                          className="secondary"
                          onClick={() =>
                            setSelectedUnits(units.map((u) => Number(u.id)))
                          }
                        >
                          Chọn tất cả
                        </button>
                        <button
                          type="button"
                          className="secondary"
                          onClick={() => setSelectedUnits([])}
                        >
                          Bỏ chọn tất cả
                        </button>
                      </div>
                      <div className="training-checks">
                        {units.map((u) => (
                          <label key={u.id}>
                            <input
                              type="checkbox"
                              checked={selectedUnits.includes(Number(u.id))}
                              onChange={(e) =>
                                setSelectedUnits((old) =>
                                  e.target.checked
                                    ? [...old, Number(u.id)]
                                    : old.filter((id) => id !== Number(u.id)),
                                )
                              }
                            />
                            {u.name}
                          </label>
                        ))}
                      </div>
                    </>
                  )}
                  {assignmentMode === "common" && (
                    <small>
                      Hoạt động sẽ được giao tự động cho toàn bộ {units.length}{" "}
                      Chi đoàn.
                    </small>
                  )}
                  <small>
                    Mỗi Chi đoàn có hồ sơ, điểm danh, minh chứng và kết quả
                    riêng. Thống kê đếm theo lượt giao Chi đoàn.
                  </small>
                  {assignmentMode === "separate" &&
                    selectedUnits.map((id) => (
                      <div className="training-result" key={id}>
                        <b>{units.find((u) => Number(u.id) === id)?.name}</b>
                        <label>Tên hoạt động riêng</label>
                        <input
                          required
                          minLength={3}
                          maxLength={200}
                          value={unitDetails[id]?.title ?? form.title}
                          onChange={(e) =>
                            setUnitDetails((old) => ({
                              ...old,
                              [id]: { ...old[id], title: e.target.value },
                            }))
                          }
                        />
                        <label>Nội dung riêng</label>
                        <textarea
                          value={unitDetails[id]?.summary ?? form.summary}
                          onChange={(e) =>
                            setUnitDetails((old) => ({
                              ...old,
                              [id]: { ...old[id], summary: e.target.value },
                            }))
                          }
                        />
                      </div>
                    ))}
                </div>
              )}
              {isAdmin && !!editing && (
                <div>
                  <label>Chi đoàn nhận hoạt động</label>
                  <select
                    value={form.chi_doan_id || ""}
                    onChange={(e) =>
                      setForm({ ...form, chi_doan_id: e.target.value })
                    }
                    required
                  >
                    <option value="">Chọn chi đoàn</option>
                    {units.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}
              <div>
                <label>Trạng thái thực hiện</label>
                <select
                  value={form.status || "Dự kiến"}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                  disabled={!isAdmin && !canUnitEdit(editing)}
                >
                  {["Dự kiến", "Đang thực hiện", "Hoàn thành", "Tạm hoãn"].map(
                    (x) => (
                      <option key={x}>{x}</option>
                    ),
                  )}
                </select>
              </div>
              <div className="wide-field">
                <label>Nội dung / kết quả thực hiện</label>
                <textarea
                  value={form.summary || ""}
                  onChange={(e) =>
                    setForm({ ...form, summary: e.target.value })
                  }
                  disabled={!isAdmin && !canUnitEdit(editing)}
                />
              </div>
              <div className="wide-field">
                <label>
                  {isAdmin
                    ? "File kế hoạch / tài liệu hoạt động"
                    : "Tải file kế hoạch, báo cáo hoặc minh chứng (PDF, Word, Excel, PNG, JPG; tối đa 8 MB)"}
                </label>
                {(isAdmin || canUnitEdit(editing)) && (
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx,.xls,.xlsx,.png,.jpg,.jpeg"
                    onChange={(e) => setFile(e.target.files?.[0] || null)}
                  />
                )}
                {file && <small>{file.name}</small>}
                {isUnit &&
                  canUnitEdit(editing) &&
                  docs.length === 0 &&
                  !file && (
                    <small className="subline">
                      Có thể đính kèm file kế hoạch, báo cáo hoặc minh chứng.
                    </small>
                  )}
                {docs.map((d) => (
                  <div key={d.id}>
                    <button
                      type="button"
                      className="secondary"
                      onClick={() => downloadDoc(editing!, d)}
                    >
                      <Download size={14} /> {d.file_name}
                    </button>
                  </div>
                ))}
              </div>
              <div className="wide-field">
                <b>
                  Trạng thái xác nhận:{" "}
                  {editing?.review_status || "Chờ chi đoàn thực hiện"}
                </b>
                {editing?.review_note && (
                  <p>Ý kiến Đoàn cơ sở: {editing.review_note}</p>
                )}
              </div>
            </div>
            <div className="modal-actions">
              <button
                type="button"
                className="secondary"
                onClick={() => setModal(false)}
              >
                Đóng
              </button>
              {(isAdmin || canUnitEdit(editing)) && (
                <button
                  className="primary"
                  disabled={
                    saving || (isAdmin && !editing && !selectedUnits.length)
                  }
                >
                  {saving
                    ? "Đang lưu…"
                    : isUnit
                      ? "Gửi báo cáo để xác nhận"
                      : editing
                        ? "Lưu thay đổi"
                        : "Giao hoạt động"}
                </button>
              )}
            </div>
          </form>
        </div>
      )}
      {!modal && isUnit && (
        <div className="notice">
          <FileText size={18} />
          <div>
            <b>Quy trình báo cáo</b>
            <p>
              Chọn hoạt động được giao, cập nhật trạng thái thực hiện và tải lên
              file kế hoạch, báo cáo hoặc minh chứng. Ngày bắt đầu và kết thúc
              do Admin phân công.
            </p>
          </div>
        </div>
      )}
    </>
  );
}
function Reports({ role }: { role: string }) {
  const [data, setData] = useState<any>(null),
    [err, setErr] = useState(""),
    [units, setUnits] = useState<Unit[]>([]),
    [unitId, setUnitId] = useState(""),
    [statusSort, setStatusSort] = useState<"asc" | "desc" | "">("");
  useEffect(() => {
    api("/reports/summary")
      .then(setData)
      .catch((e) => setErr(e.message));
    if (role === "admin")
      api("/chi-doans")
        .then((d: any) => setUnits(d.items))
        .catch(() => {});
  }, []);
  const download = async (kind: "members" | "activities") => {
    try {
      const suffix =
        kind === "activities" && role === "admin" && unitId
          ? "?chi_doan_id=" + encodeURIComponent(unitId)
          : "";
      const r: any = await api("/reports/" + kind + ".csv" + suffix);
      const blob = await r.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download =
        kind === "members"
          ? "danh-sach-doan-vien.csv"
          : "bao-cao-hoat-dong-doan.csv";
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      setErr((e as Error).message);
    }
  };
  const statusRows = [...(data?.recentActivities || [])].sort(
    (a: any, b: any) => {
      if (!statusSort) return 0;
      const n = String(a.status || "").localeCompare(
        String(b.status || ""),
        "vi",
      );
      return statusSort === "asc" ? n : -n;
    },
  );
  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow">TỔNG HỢP SỐ LIỆU</div>
          <h1>Báo cáo – thống kê</h1>
          <p>Tổng hợp cơ cấu đoàn viên và tình hình hoạt động.</p>
        </div>
        <div className="heading-actions">
          <button className="primary" onClick={() => download("activities")}>
            <Download size={16} /> Xuất tình hình hoạt động
          </button>
        </div>
      </div>
      {role === "admin" && (
        <div className="toolbar">
          <label>Xuất báo cáo theo chi đoàn</label>
          <select value={unitId} onChange={(e) => setUnitId(e.target.value)}>
            <option value="">Tất cả chi đoàn</option>
            {units.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name}
              </option>
            ))}
          </select>
        </div>
      )}
      {["admin", "secretary", "unit_secretary"].includes(role) && (
        <Phase4Reports api={api} role={role} />
      )}
      {err && <div className="alert">{err}</div>}
      <div className="stats-grid report-stats-grid">
        {[
          ["Tổng chi đoàn", data?.byUnit?.length ?? "—"],
          ["Tổng đoàn viên", data?.totals?.total ?? "—"],
          [
            "Tổng hoạt động",
            data?.activityByStatus
              ? data.activityByStatus.reduce(
                  (sum: number, row: any) => sum + Number(row.total || 0),
                  0,
                )
              : "—",
          ],
        ].map(([l, v]) => (
          <div className="stat-card" key={String(l)}>
            <div className="stat-label">{l}</div>
            <div className="stat-value">{v}</div>
          </div>
        ))}
      </div>
      <div className="panel">
        <h3>Thống kê theo chi đoàn</h3>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Chi đoàn</th>
                <th>Tổng số</th>
                <th>Đang sinh hoạt</th>
              </tr>
            </thead>
            <tbody>
              {(data?.byUnit || []).map((x: any) => (
                <tr key={x.name}>
                  <td>
                    <b>{x.name}</b>
                  </td>
                  <td>{x.total}</td>
                  <td>{x.active || 0}</td>
                </tr>
              ))}
              {!data?.byUnit?.length && (
                <tr>
                  <td colSpan={3} className="empty">
                    Chưa có dữ liệu.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      <div className="panel">
        <h3>Tình hình hoạt động</h3>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Hoạt động</th>
                <th>Ngày bắt đầu</th>
                <th>Ngày kết thúc</th>
                <th>Chi đoàn</th>
                <th>
                  <button
                    className="sort-heading"
                    onClick={() =>
                      setStatusSort((v) =>
                        v === "" ? "asc" : v === "asc" ? "desc" : "",
                      )
                    }
                  >
                    Trạng thái{" "}
                    {statusSort === "asc"
                      ? "↑"
                      : statusSort === "desc"
                        ? "↓"
                        : "↕"}
                  </button>
                </th>
              </tr>
            </thead>
            <tbody>
              {statusRows.map((x: any) => (
                <tr key={x.id ?? x.title}>
                  <td>{x.title}</td>
                  <td>{dateText(x.event_date)}</td>
                  <td>{dateText(x.end_date)}</td>
                  <td>{x.chi_doan_name || "—"}</td>
                  <td>{x.status}</td>
                </tr>
              ))}
              {!statusRows.length && (
                <tr>
                  <td colSpan={5} className="empty">
                    Chưa có dữ liệu.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="table-foot">
          Nhấn cột Trạng thái để sắp xếp tăng dần, giảm dần hoặc trở về thứ tự
          ban đầu.
        </div>
      </div>
    </>
  );
}

function UsersAdmin() {
  const [items, setItems] = useState<any[]>([]),
    [units, setUnits] = useState<Unit[]>([]),
    [msg, setMsg] = useState(""),
    [modal, setModal] = useState(false),
    [editing, setEditing] = useState<number | null>(null),
    [form, setForm] = useState<any>({
      username: "",
      display_name: "",
      role: "member",
      password: "",
      chi_doan_id: "",
    });
  const reset = () => {
    setEditing(null);
    setForm({
      username: "",
      display_name: "",
      role: "member",
      password: "",
      chi_doan_id: "",
    });
  };
  const load = () =>
    api("/users")
      .then((d: any) => setItems(d.items))
      .catch((e) => setMsg(e.message));
  useEffect(() => {
    load();
    api("/chi-doans").then((d: any) => setUnits(d.items));
  }, []);
  const open = (u?: any) => {
    setEditing(u?.id ?? null);
    setForm(
      u
        ? {
            username: u.username,
            display_name: u.display_name,
            role: u.role,
            password: "",
            chi_doan_id: u.chi_doan_id ? String(u.chi_doan_id) : "",
          }
        : {
            username: "",
            display_name: "",
            role: "member",
            password: "",
            chi_doan_id: "",
          },
    );
    setModal(true);
  };
  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const body = {
        ...form,
        chi_doan_id: form.chi_doan_id ? Number(form.chi_doan_id) : null,
      };
      if (!body.password) delete body.password;
      await api("/users" + (editing ? "/" + editing : ""), {
        method: editing ? "PUT" : "POST",
        body: JSON.stringify(body),
      });
      setModal(false);
      reset();
      setMsg(editing ? "Đã cập nhật tài khoản." : "Đã tạo tài khoản.");
      load();
    } catch (e) {
      setMsg((e as Error).message);
    }
  };
  const remove = async (u: any) => {
    if (
      !confirm(`Xóa tài khoản ${u.username}? Thao tác này không thể hoàn tác.`)
    )
      return;
    try {
      await api("/users/" + u.id, { method: "DELETE" });
      setMsg("Đã xóa tài khoản.");
      load();
    } catch (e) {
      setMsg((e as Error).message);
    }
  };
  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow">QUẢN TRỊ HỆ THỐNG</div>
          <h1>Tài khoản người dùng</h1>
          <p>Quản lý tài khoản đăng nhập và phân công chi đoàn.</p>
        </div>
        <button className="primary" onClick={() => open()}>
          <Plus size={16} /> Tạo tài khoản
        </button>
      </div>
      {msg && (
        <div className="alert">
          {msg}
          <button onClick={() => setMsg("")}>×</button>
        </div>
      )}
      <div className="panel">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Tên đăng nhập</th>
                <th>Họ tên hiển thị</th>
                <th>Vai trò</th>
                <th>Chi đoàn</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {items.map((u) => (
                <tr key={u.id}>
                  <td>{u.username}</td>
                  <td>
                    <b>{u.display_name}</b>
                  </td>
                  <td>{roles[u.role]}</td>
                  <td>{u.chi_doan_name || "—"}</td>
                  <td>
                    {u.role !== "admin" && (
                      <>
                        <button
                          className="icon-btn"
                          title="Sửa tài khoản"
                          onClick={() => open(u)}
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          className="icon-btn"
                          title="Xóa tài khoản"
                          onClick={() => remove(u)}
                        >
                          <Trash2 size={15} />
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
              {!items.length && (
                <tr>
                  <td colSpan={5} className="empty">
                    Chưa có tài khoản.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      {modal && (
        <div className="modal-backdrop">
          <form className="modal" onSubmit={save}>
            <div className="modal-head">
              <h2>{editing ? "Sửa tài khoản" : "Tạo tài khoản mới"}</h2>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setModal(false)}
              >
                ×
              </button>
            </div>
            <div className="form-grid">
              <div>
                <label>Tên đăng nhập *</label>
                <input
                  required
                  minLength={3}
                  value={form.username}
                  onChange={(e) =>
                    setForm({ ...form, username: e.target.value })
                  }
                />
              </div>
              <div>
                <label>Họ tên hiển thị *</label>
                <input
                  required
                  value={form.display_name}
                  onChange={(e) =>
                    setForm({ ...form, display_name: e.target.value })
                  }
                />
              </div>
              <div>
                <label>
                  {editing
                    ? "Mật khẩu mới (để trống nếu không đổi)"
                    : "Mật khẩu tạm *"}
                </label>
                <input
                  type="password"
                  minLength={14}
                  required={!editing}
                  value={form.password}
                  onChange={(e) =>
                    setForm({ ...form, password: e.target.value })
                  }
                />
              </div>
              <div>
                <label>Vai trò</label>
                <select
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                >
                  {Object.entries(roles)
                    .filter(([k]) => k !== "admin")
                    .map(([k, v]) => (
                      <option value={k}>{v as string}</option>
                    ))}
                </select>
              </div>
              <div>
                <label>
                  Chi đoàn phụ trách {form.role === "unit_secretary" ? "*" : ""}
                </label>
                <select
                  required={form.role === "unit_secretary"}
                  value={form.chi_doan_id}
                  onChange={(e) =>
                    setForm({ ...form, chi_doan_id: e.target.value })
                  }
                >
                  <option value="">Không áp dụng</option>
                  {units.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="modal-actions">
              <button
                type="button"
                className="secondary"
                onClick={() => setModal(false)}
              >
                Hủy
              </button>
              <button className="primary">
                {editing ? "Lưu thay đổi" : "Tạo tài khoản"}
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
function dateVal(v: any) {
  if (!v) return "";
  if (typeof v === "string") return v.slice(0, 10);
  return new Date(v).toISOString().slice(0, 10);
}
function dateText(v: any) {
  return v
    ? new Date(dateVal(v) + "T00:00:00").toLocaleDateString("vi-VN")
    : "—";
}

function memberMissing(v: unknown) {
  return (
    v == null ||
    /^(?:[-–—]+|không|khong)?$/iu.test(String(v).trim().normalize("NFC"))
  );
}
function memberText(v: unknown) {
  return memberMissing(v) ? "-" : String(v);
}
function memberDateText(v: unknown) {
  return memberMissing(v) ? "-" : dateText(v);
}

function parseMemberCsv(text: string) {
  text = text.replace(/^\uFEFF/, "");
  const delimiter = text.split(/\r?\n/)[0].includes(";") ? ";" : ",";
  const rows: string[][] = [];
  let row: string[] = [],
    cell = "",
    quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === '"') {
      if (quoted && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else quoted = !quoted;
    } else if (!quoted && c === delimiter) {
      row.push(cell.trim());
      cell = "";
    } else if (!quoted && (c === "\n" || c === "\r")) {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(cell.trim());
      if (row.some(Boolean)) rows.push(row);
      row = [];
      cell = "";
    } else cell += c;
  }
  if (quoted) throw new Error("File CSV có dấu ngoặc kép chưa đóng.");
  row.push(cell.trim());
  if (row.some(Boolean)) rows.push(row);
  const headers =
    rows
      .shift()
      ?.map((x) =>
        x.normalize("NFC").toLowerCase().replace(/\s+/g, " ").trim(),
      ) || [];
  const keys = ["họ và tên", "ngày sinh", "chi đoàn"];
  if (keys.some((k) => !headers.includes(k)))
    throw new Error("File thiếu cột. Hãy sử dụng file mẫu.");
  return rows.map((r, i) => {
    if (r.length !== headers.length)
      throw new Error(`Dòng ${i + 2} sai số cột.`);
    const get = (k: string) => {
      const value = (r[headers.indexOf(k)] || "").replace(
        /^'(?=[\s]*[=+@-])/,
        "",
      );
      return memberMissing(value) ? "" : value;
    };
    const date = (k: string) =>
      get(k).replace(
        /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/,
        (_, d, m, y) => `${y}-${m.padStart(2, "0")}-${d.padStart(2, "0")}`,
      );
    let dob = get("ngày sinh");
    const m = dob.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
    if (m) dob = `${m[3]}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}`;
    return {
      full_name: get("họ và tên"),
      hometown: get("quê quán") || null,
      permanent_address: get("hktt") || null,
      service_rank_position: get("cấp bậc - chức vụ") || null,
      police_join_date: date("ngày vào cand") || null,
      education_level: get("trình độ học vấn") || null,
      political_level: get("chính trị") || null,
      it_language: get("tin học/ngoại ngữ") || null,
      party_join_date: date("ngày vào đảng") || null,
      talents: get("năng khiếu") || null,
      csnv_exam: get("thi thpt/vb2") || null,
      csnv_graduation: get("xét cn") || null,
      csnv_aspiration:
        get("nguyện vọng sau khi hoàn thành nvqs (học gì hoặc làm nghề gì)") ||
        null,

      date_of_birth: dob,
      chi_doan_name: get("chi đoàn"),
      unit_name: get("đơn vị"),
      blood_group: get("nhóm máu").toUpperCase().replace(/^0/, "O"),
      position_name: get("chức vụ đoàn (bch)") || get("chức vụ") || "Đoàn viên",
      union_join_date: get("ngày vào đoàn").replace(
        /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/,
        (_, d, m, y) => `${y}-${m.padStart(2, "0")}-${d.padStart(2, "0")}`,
      ),
      gender: get("giới tính") || null,
      phone: get("sđt") || get("điện thoại") || null,
      email: get("email") || null,
      notes: get("ghi chú") || null,
      status: get("trạng thái") || "Đang sinh hoạt",
    };
  });
}
function BloodBank({ role }: { role: string }) {
  const [items, setItems] = useState<Member[]>([]),
    [q, setQ] = useState(""),
    [group, setGroup] = useState(""),
    [unit, setUnit] = useState(""),
    [msg, setMsg] = useState(""),
    [busy, setBusy] = useState(false);
  const [history, setHistory] = useState<{
    member: Member;
    items: any[];
  } | null>(null);
  const showHistory = async (m: Member) => {
    try {
      const d = await api(`/members/${m.id}/blood/history`);
      setHistory({ member: m, items: d.items });
    } catch (e) {
      setMsg((e as Error).message);
    }
  };
  const canEdit = ["admin", "secretary", "unit_secretary"].includes(role);
  const load = async () => {
    try {
      const d = await api("/members");
      setItems(d.items);
    } catch (e) {
      setMsg((e as Error).message);
    }
  };
  useEffect(() => {
    load();
  }, []);
  const visible = items.filter(
    (m) =>
      (!group ||
        (group === "unknown" ? !m.blood_group : m.blood_group === group)) &&
      (!unit || String(m.chi_doan_id) === unit) &&
      m.full_name.toLocaleLowerCase().includes(q.toLocaleLowerCase()),
  );
  const update = async (id: number, body: object) => {
    setBusy(true);
    try {
      await api(`/members/${id}/blood`, {
        method: "PATCH",
        body: JSON.stringify(body),
      });
      await load();
      if (history && history.member.id === id)
        await showHistory(history.member);
    } catch (e) {
      setMsg((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  const add = (m: Member) => {
    const date = prompt(
      "Ngày hiến máu (YYYY-MM-DD)",
      new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Ho_Chi_Minh" }),
    );
    if (!date) return;
    const note = prompt("Ghi chú (không bắt buộc)", "");
    if (note !== null) update(m.id, { delta: 1, donation_date: date, note });
  };
  const remove = (m: Member, id?: number) => {
    if (confirm("Xác nhận giảm một lượt hiến máu?"))
      update(m.id, { delta: -1, ...(id ? { history_id: id } : {}) });
  };
  const exportCsv = () => {
    const cell = (v: any) => {
      let t = String(v ?? "");
      if (/^[\s]*[=+@-]/.test(t)) t = "'" + t;
      return '"' + t.replace(/"/g, '""') + '"';
    };
    const rows = [
      [
        "Họ và tên",
        "Ngày sinh",
        "Chi đoàn",
        "Đơn vị",
        "Nhóm máu",
        "Số lần hiến",
      ],
      ...visible.map((m) => [
        m.full_name,
        dateText(m.date_of_birth),
        m.chi_doan_name,
        m.unit_name,
        m.blood_group,
        m.donation_count,
      ]),
    ];
    const url = URL.createObjectURL(
      new Blob(
        ["\uFEFF" + rows.map((r) => r.map(cell).join(",")).join("\r\n")],
        { type: "text/csv;charset=utf-8" },
      ),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = "ngan-hang-mau.csv";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow">HỒ SƠ TỔ CHỨC</div>
          <h1>Ngân hàng máu</h1>
          <p>Tự động đồng bộ đoàn viên từ danh sách quản lý.</p>
        </div>
        <button className="secondary" onClick={load}>
          <RefreshCw size={16} /> Đồng bộ đoàn viên
        </button>
      </div>
      {msg && (
        <div className="alert">
          {msg}
          <button onClick={() => setMsg("")}>×</button>
        </div>
      )}
      <div className="panel" style={{ padding: 16, marginBottom: 16 }}>
        <h3>Thống kê nhóm máu (theo bộ lọc)</h3>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
          {[...bloodGroups.filter(Boolean), "Chưa rõ"].map((g) => {
            const members = visible.filter(
              (m) => (m.blood_group || "Chưa rõ") === g,
            );
            return (
              <div
                key={g}
                style={{
                  border: "1px solid #ddd",
                  borderRadius: 8,
                  padding: 10,
                  minWidth: 100,
                }}
              >
                <b>{g}</b>
                <div>{members.length} người</div>
                <div>
                  {members.reduce(
                    (n, m) => n + Number(m.donation_count || 0),
                    0,
                  )}{" "}
                  lượt hiến
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <div className="panel">
        <div className="toolbar" style={{ flexWrap: "wrap" }}>
          <button className="secondary" onClick={exportCsv}>
            Xuất CSV (Excel)
          </button>
          <input
            placeholder="Tìm họ và tên"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          <select value={group} onChange={(e) => setGroup(e.target.value)}>
            <option value="">Tất cả nhóm máu</option>
            <option value="unknown">Chưa rõ</option>
            {bloodGroups.filter(Boolean).map((g) => (
              <option key={g}>{g}</option>
            ))}
          </select>
          <select value={unit} onChange={(e) => setUnit(e.target.value)}>
            <option value="">Tất cả chi đoàn</option>
            {Array.from(
              new Map(
                items
                  .filter((m) => m.chi_doan_id)
                  .map((m) => [m.chi_doan_id, m.chi_doan_name]),
              ).entries(),
            ).map(([id, name]) => (
              <option key={id} value={String(id)}>
                {name}
              </option>
            ))}
          </select>
        </div>
        <div className="table-foot">
          {visible.length} đoàn viên · Tổng số lần hiến:{" "}
          <b>
            {visible.reduce((n, m) => n + Number(m.donation_count || 0), 0)}
          </b>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                {[
                  "Họ và tên",
                  "Ngày sinh",
                  "Chi đoàn",
                  "Đơn vị",
                  "Nhóm máu",
                  "Số lần hiến",
                ].map((h) => (
                  <th key={h}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {visible.map((m) => (
                <tr key={m.id}>
                  <td>
                    <b>{m.full_name}</b>
                  </td>
                  <td>{dateText(m.date_of_birth)}</td>
                  <td>{m.chi_doan_name || "—"}</td>
                  <td>{m.unit_name || "—"}</td>
                  <td>
                    <span className="pill">{m.blood_group || "Chưa rõ"}</span>
                  </td>
                  <td style={{ whiteSpace: "nowrap" }}>
                    {canEdit && (
                      <button
                        className="secondary"
                        disabled={busy || !m.donation_count}
                        onClick={() => remove(m)}
                      >
                        −
                      </button>
                    )}{" "}
                    <b>{m.donation_count || 0}</b>{" "}
                    {canEdit && (
                      <button
                        className="secondary"
                        disabled={busy}
                        onClick={() => add(m)}
                      >
                        +
                      </button>
                    )}{" "}
                    <button
                      className="secondary"
                      onClick={() => showHistory(m)}
                    >
                      Lịch sử
                    </button>
                  </td>
                </tr>
              ))}
              {!visible.length && (
                <tr>
                  <td colSpan={6} className="empty">
                    Không có đoàn viên phù hợp.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      {history && (
        <div className="panel" style={{ padding: 16, marginTop: 16 }}>
          <div className="toolbar">
            <h3>Lịch sử hiến máu – {history.member.full_name}</h3>
            <button className="secondary" onClick={() => setHistory(null)}>
              Đóng
            </button>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Ngày hiến</th>
                  <th>Số lượt</th>
                  <th>Ghi chú</th>
                  <th>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {history.items.map((h) => (
                  <tr key={h.id}>
                    <td>
                      {h.donation_date
                        ? dateText(h.donation_date)
                        : "Chưa rõ (dữ liệu cũ)"}
                    </td>
                    <td>{h.quantity}</td>
                    <td>{h.note || "—"}</td>
                    <td>
                      {canEdit && (
                        <button
                          className="secondary"
                          disabled={busy}
                          onClick={() => remove(history.member, h.id)}
                        >
                          Giảm 1 lượt
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
                {!history.items.length && (
                  <tr>
                    <td colSpan={4}>Chưa có lịch sử hiến máu.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </>
  );
}

function ExecutivePanel({
  unit,
  canEdit,
  close,
}: {
  unit: Unit;
  canEdit: boolean;
  close: () => void;
}) {
  const [rows, setRows] = useState<any[]>([]),
    [members, setMembers] = useState<Member[]>([]),
    [msg, setMsg] = useState(""),
    [busy, setBusy] = useState(false);
  const [form, setForm] = useState({
    member_id: "",
    position_name: "Bí thư",
    start_date: "",
    end_date: "",
    note: "",
  });
  const [ending, setEnding] = useState<Record<number, string>>({});
  const base = `/chi-doans/${unit.id}/executive-members`;
  const load = () =>
    api(base)
      .then((d) => setRows(d.items))
      .catch((e) => setMsg(e.message));
  useEffect(() => {
    load();
    if (canEdit)
      api(`/members?chi_doan_id=${unit.id}`)
        .then((d) =>
          setMembers(
            d.items.filter((m: Member) => m.status === "Đang sinh hoạt"),
          ),
        )
        .catch((e) => setMsg(e.message));
  }, []);
  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api(base, {
        method: "POST",
        body: JSON.stringify({
          ...form,
          member_id: Number(form.member_id),
          end_date: form.end_date || null,
        }),
      });
      setMsg("Đã bổ sung thành viên BCH.");
      setForm({ ...form, member_id: "", note: "" });
      await load();
    } catch (e) {
      setMsg((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  const end = async (id: number) => {
    setBusy(true);
    try {
      await api(`${base}/${id}/end`, {
        method: "PATCH",
        body: JSON.stringify({ end_date: ending[id] }),
      });
      setMsg("Đã cập nhật ngày kết thúc.");
      await load();
    } catch (e) {
      setMsg((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="panel executive-panel">
      <div className="executive-head">
        <h2>Ban Chấp hành — {unit.name}</h2>
        <button className="secondary" onClick={close}>
          Đóng BCH
        </button>
      </div>
      {msg && <div className="alert">{msg}</div>}
      {canEdit && (
        <form className="executive-form" onSubmit={save}>
          <h3>Thêm thành viên Ban Chấp hành</h3>
          <div className="form-grid">
            <div>
              <label>Đoàn viên</label>
              <select
                required
                value={form.member_id}
                onChange={(e) =>
                  setForm({ ...form, member_id: e.target.value })
                }
              >
                <option value="">Chọn đoàn viên</option>
                {members.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.full_name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label>Chức vụ</label>
              <select
                value={form.position_name}
                onChange={(e) =>
                  setForm({ ...form, position_name: e.target.value })
                }
              >
                {["Bí thư", "Phó Bí thư", "Ủy viên BCH"].map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </select>
            </div>
            <div>
              <label>Ngày bắt đầu</label>
              <input
                type="date"
                required
                value={form.start_date}
                onChange={(e) =>
                  setForm({ ...form, start_date: e.target.value })
                }
              />
            </div>
            <div>
              <label>Ngày kết thúc (nếu có)</label>
              <input
                type="date"
                min={form.start_date}
                value={form.end_date}
                onChange={(e) => setForm({ ...form, end_date: e.target.value })}
              />
            </div>
            <div>
              <label>Ghi chú / nhiệm kỳ</label>
              <input
                value={form.note}
                onChange={(e) => setForm({ ...form, note: e.target.value })}
              />
            </div>
          </div>
          <div className="modal-actions">
            <button className="primary" disabled={busy}>
              Thêm thành viên BCH
            </button>
          </div>
        </form>
      )}
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Đoàn viên</th>
              <th>Chức vụ</th>
              <th>Bắt đầu</th>
              <th>Kết thúc</th>
              <th>Ghi chú</th>
              {canEdit && <th>Kết thúc nhiệm kỳ</th>}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td>{r.full_name}</td>
                <td>{r.position_name}</td>
                <td>{dateText(r.start_date)}</td>
                <td>{dateText(r.end_date)}</td>
                <td>{r.note || "—"}</td>
                {canEdit && (
                  <td>
                    <input
                      type="date"
                      min={dateVal(r.start_date)}
                      max={dateVal(r.end_date) || undefined}
                      value={ending[r.id] || ""}
                      onChange={(e) =>
                        setEnding({ ...ending, [r.id]: e.target.value })
                      }
                    />
                    <button
                      className="secondary"
                      disabled={busy || !ending[r.id]}
                      onClick={() => end(r.id)}
                    >
                      Lưu
                    </button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
        {!rows.length && <div className="empty">Chưa có dữ liệu BCH.</div>}
      </div>
      <p>
        Chức vụ hồ sơ đoàn viên tự đồng bộ theo nhiệm kỳ BCH đang hiệu lực (bao
        gồm ngày kết thúc).
      </p>
    </div>
  );
}
