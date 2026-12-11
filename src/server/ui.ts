export function renderHomePage(): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>A4D Event Registration API</title>
  <style>
    :root {
      --bg: #f4f7fb;
      --surface: #ffffff;
      --border: #dce3ed;
      --text: #162235;
      --muted: #5a6a85;
      --primary: #1a73e8;
      --primary-hover: #1558b0;
      --success-bg: #e6f4ea;
      --success-text: #137333;
      --warn-bg: #fef7e0;
      --warn-text: #b06000;
      --danger-bg: #fce8e6;
      --danger-text: #c5221f;
      --info-bg: #e8f0fe;
      --info-text: #1967d2;
    }
    * { box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      margin: 0;
      background: var(--bg);
      color: var(--text);
      line-height: 1.5;
    }
    header {
      background: var(--surface);
      border-bottom: 1px solid var(--border);
      padding: 14px 24px;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }
    .brand { display: flex; align-items: center; gap: 12px; }
    .brand h1 { margin: 0; font-size: 1.25rem; color: var(--primary); }
    .pill {
      display: inline-block;
      padding: 2px 10px;
      border-radius: 999px;
      font-size: 0.78rem;
      font-weight: 600;
      background: var(--info-bg);
      color: var(--info-text);
    }
    .pill.published, .pill.confirmed, .pill.checked-in { background: var(--success-bg); color: var(--success-text); }
    .pill.draft, .pill.waitlisted { background: var(--warn-bg); color: var(--warn-text); }
    .pill.cancelled { background: var(--danger-bg); color: var(--danger-text); }
    main { max-width: 1080px; margin: 24px auto; padding: 0 16px 48px; }
    .card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 20px;
      margin-bottom: 20px;
      box-shadow: 0 1px 2px rgba(16, 24, 40, 0.04);
    }
    h2, h3 { margin-top: 0; }
    .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 16px; }
    .kpi-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(130px, 1fr)); gap: 10px; margin: 12px 0 16px; }
    .kpi {
      background: var(--bg);
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 10px 12px;
    }
    .kpi .label { font-size: 0.75rem; color: var(--muted); text-transform: uppercase; letter-spacing: 0.03em; }
    .kpi .val { font-size: 1.25rem; font-weight: 700; margin-top: 2px; }
    .row { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; }
    .form-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 12px; }
    label { display: block; font-size: 0.85rem; font-weight: 600; margin-bottom: 4px; color: var(--muted); }
    input {
      width: 100%;
      padding: 8px 10px;
      border: 1px solid var(--border);
      border-radius: 6px;
      font-size: 0.95rem;
      background: #fff;
    }
    button {
      cursor: pointer;
      border: 1px solid var(--border);
      background: var(--surface);
      color: var(--text);
      padding: 8px 14px;
      border-radius: 6px;
      font-size: 0.9rem;
      font-weight: 600;
    }
    button.primary { background: var(--primary); border-color: var(--primary); color: #fff; }
    button.primary:hover { background: var(--primary-hover); }
    button.danger { background: var(--danger-bg); border-color: #f4c7c3; color: var(--danger-text); }
    button:disabled { opacity: 0.55; cursor: not-allowed; }
    .alert {
      padding: 12px 16px;
      border-radius: 8px;
      margin-bottom: 16px;
      display: none;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }
    .alert.show { display: flex; }
    .alert.error { background: var(--danger-bg); color: var(--danger-text); border: 1px solid #f4c7c3; }
    .alert.success { background: var(--success-bg); color: var(--success-text); border: 1px solid #b7e1cd; }
    table { width: 100%; border-collapse: collapse; margin-top: 8px; font-size: 0.92rem; }
    th, td { text-align: left; padding: 10px 8px; border-bottom: 1px solid var(--border); }
    th { color: var(--muted); font-weight: 600; font-size: 0.82rem; text-transform: uppercase; }
    .muted { color: var(--muted); font-size: 0.88rem; }
    .hidden { display: none !important; }
    .footer-links { margin-top: 24px; font-size: 0.82rem; color: var(--muted); }
    .footer-links a { color: var(--primary); text-decoration: none; margin-right: 12px; }
  </style>
</head>
<body>
  <header>
    <div class="brand">
      <h1>A4D Event Registration API</h1>
      <span class="pill">Event Portal</span>
    </div>
    <div id="user-bar" class="row hidden">
      <span id="user-email" class="muted"></span>
      <span id="user-role" class="pill"></span>
      <button id="logout-btn" type="button" data-testid="logout-btn">Log out</button>
    </div>
  </header>

  <main>
    <div id="alert-box" class="alert" role="alert" data-testid="alert-box">
      <span id="alert-msg"></span>
      <button type="button" onclick="hideAlert()">Dismiss</button>
    </div>

    <section id="login-view" class="card" data-testid="login-view">
      <h2>Sign In</h2>
      <p class="muted">Sign in with your organizer or participant account to manage or register for campus events.</p>
      <form id="login-form" class="form-grid" style="max-width: 560px;">
        <div>
          <label for="login-email">Email</label>
          <input id="login-email" data-testid="login-email" type="email" required placeholder="user@example.test">
        </div>
        <div>
          <label for="login-password">Password</label>
          <input id="login-password" data-testid="login-password" type="password" required placeholder="Enter password">
        </div>
        <div style="grid-column: 1 / -1;">
          <button class="primary" type="submit" data-testid="login-submit">Sign In</button>
        </div>
      </form>
    </section>

    <section id="participant-view" class="hidden" data-testid="participant-view">
      <div class="card">
        <div class="row" style="justify-content: space-between; margin-bottom: 12px;">
          <h2 style="margin: 0;">Upcoming Published Events</h2>
          <form id="search-form" class="row">
            <input id="search-q" data-testid="search-input" type="search" placeholder="Filter by title..." style="width: 220px;">
            <button type="submit" data-testid="search-submit">Search</button>
            <button type="button" onclick="loadParticipantWorkspace()">Refresh</button>
          </form>
        </div>
        <div id="events-list" class="grid" data-testid="events-list"></div>
      </div>

      <div class="card">
        <h2>My Registrations</h2>
        <table>
          <thead>
            <tr>
              <th>Event</th>
              <th>Start Date</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody id="my-regs-body" data-testid="my-regs-body"></tbody>
        </table>
      </div>
    </section>

    <section id="organizer-view" class="hidden" data-testid="organizer-view">
      <div class="card">
        <h2>Create Draft Event</h2>
        <form id="create-event-form" class="form-grid">
          <div>
            <label for="ev-title">Title</label>
            <input id="ev-title" data-testid="create-title" type="text" required placeholder="Workshop title">
          </div>
          <div>
            <label for="ev-starts">Start Date &amp; Time</label>
            <input id="ev-starts" data-testid="create-starts" type="datetime-local" required>
          </div>
          <div>
            <label for="ev-cap">Capacity</label>
            <input id="ev-cap" data-testid="create-capacity" type="number" min="1" required value="10">
          </div>
          <div>
            <label for="ev-deadline">Registration Deadline (Optional)</label>
            <input id="ev-deadline" data-testid="create-deadline" type="datetime-local">
          </div>
          <div style="grid-column: 1 / -1;">
            <button class="primary" type="submit" data-testid="create-submit">Create Draft</button>
          </div>
        </form>
      </div>

      <div class="card">
        <div class="row" style="justify-content: space-between; margin-bottom: 12px;">
          <h2 style="margin: 0;">My Events</h2>
          <button type="button" onclick="loadOrganizerWorkspace()">Refresh</button>
        </div>
        <div id="org-events-list" class="grid" data-testid="org-events-list"></div>
      </div>

      <div id="edit-panel" class="card hidden" data-testid="edit-panel">
        <h3>Edit Event</h3>
        <form id="edit-event-form" class="form-grid">
          <input id="edit-id" type="hidden">
          <div>
            <label for="edit-title">Title</label>
            <input id="edit-title" data-testid="edit-title" type="text" required>
          </div>
          <div>
            <label for="edit-starts">Start Date &amp; Time</label>
            <input id="edit-starts" data-testid="edit-starts" type="datetime-local" required>
          </div>
          <div>
            <label for="edit-cap">Capacity</label>
            <input id="edit-cap" data-testid="edit-capacity" type="number" min="1" required>
          </div>
          <div>
            <label for="edit-deadline">Registration Deadline</label>
            <input id="edit-deadline" data-testid="edit-deadline" type="datetime-local">
          </div>
          <div class="row" style="grid-column: 1 / -1;">
            <button class="primary" type="submit" data-testid="edit-submit">Save Changes</button>
            <button type="button" onclick="closeEditPanel()">Cancel</button>
          </div>
        </form>
      </div>

      <div id="manage-panel" class="card hidden" data-testid="manage-panel">
        <div class="row" style="justify-content: space-between;">
          <h3 id="manage-title" style="margin: 0;">Event Registrations &amp; Attendance</h3>
          <button type="button" onclick="closeManagePanel()">Close</button>
        </div>
        <div id="attendance-kpis" class="kpi-grid" data-testid="attendance-kpis"></div>
        <table>
          <thead>
            <tr>
              <th>Participant</th>
              <th>Status</th>
              <th>Check-In</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody id="event-regs-body" data-testid="event-regs-body"></tbody>
        </table>
      </div>
    </section>

    <div class="footer-links">
      API Endpoints:
      <a href="/api/health" target="_blank">/api/health</a>
      <a href="/api/ready" target="_blank">/api/ready</a>
      <a href="/api/categories" target="_blank">/api/categories</a>
    </div>
  </main>

  <script>
    let currentUser = null;
    let managedEventId = null;
    const organizerEventsCache = new Map();

    function esc(v) {
      return String(v ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
    }

    function fmtDate(iso) {
      if (!iso) return "None";
      const d = new Date(iso);
      return Number.isNaN(d.getTime()) ? String(iso) : d.toLocaleString();
    }

    function toLocalInput(iso) {
      if (!iso) return "";
      const d = new Date(iso);
      if (Number.isNaN(d.getTime())) return "";
      const pad = (n) => String(n).padStart(2, "0");
      return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()) + "T" + pad(d.getHours()) + ":" + pad(d.getMinutes());
    }

    function showAlert(msg, kind) {
      const box = document.getElementById("alert-box");
      const txt = document.getElementById("alert-msg");
      txt.textContent = msg;
      box.className = "alert show " + (kind || "error");
    }

    function hideAlert() {
      document.getElementById("alert-box").className = "alert";
    }

    async function api(path, options) {
      const opts = Object.assign({ credentials: "same-origin" }, options || {});
      opts.headers = Object.assign({ "Content-Type": "application/json", Accept: "application/json" }, opts.headers || {});
      const res = await fetch(path, opts);
      let body = null;
      try { body = await res.json(); } catch (_) {}
      if (!res.ok) {
        const msg = (body && body.error && body.error.message) || ("Request failed (" + res.status + ")");
        throw new Error(msg);
      }
      return body;
    }

    function renderAuthState(user) {
      currentUser = user;
      const loginView = document.getElementById("login-view");
      const pView = document.getElementById("participant-view");
      const oView = document.getElementById("organizer-view");
      const userBar = document.getElementById("user-bar");

      if (!user) {
        loginView.classList.remove("hidden");
        pView.classList.add("hidden");
        oView.classList.add("hidden");
        userBar.classList.add("hidden");
        return;
      }

      loginView.classList.add("hidden");
      userBar.classList.remove("hidden");
      document.getElementById("user-email").textContent = user.email;
      document.getElementById("user-role").textContent = user.role;

      if (user.role === "ORGANIZER") {
        pView.classList.add("hidden");
        oView.classList.remove("hidden");
        loadOrganizerWorkspace();
      } else {
        oView.classList.add("hidden");
        pView.classList.remove("hidden");
        loadParticipantWorkspace();
      }
    }

    async function checkSession() {
      try {
        const user = await api("/api/auth/me");
        renderAuthState(user);
      } catch (_) {
        renderAuthState(null);
      }
    }

    document.getElementById("login-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      hideAlert();
      const email = document.getElementById("login-email").value;
      const password = document.getElementById("login-password").value;
      try {
        const user = await api("/api/auth/login", {
          method: "POST",
          body: JSON.stringify({ email, password }),
        });
        document.getElementById("login-password").value = "";
        renderAuthState(user);
      } catch (err) {
        showAlert(err.message, "error");
      }
    });

    document.getElementById("logout-btn").addEventListener("click", async () => {
      hideAlert();
      await api("/api/auth/logout", { method: "POST" });
      closeManagePanel();
      closeEditPanel();
      renderAuthState(null);
    });

    document.getElementById("search-form").addEventListener("submit", (e) => {
      e.preventDefault();
      loadParticipantWorkspace();
    });

    async function loadParticipantWorkspace() {
      try {
        const q = document.getElementById("search-q").value.trim().toLowerCase();
        const [evData, regData] = await Promise.all([api("/api/events"), api("/api/registrations")]);
        const allEvents = Array.isArray(evData) ? evData : (evData.events || []);
        const events = q
          ? allEvents.filter((ev) => String(ev.title || "").toLowerCase().includes(q))
          : allEvents;
        const regs = Array.isArray(regData) ? regData : (regData.registrations || []);

        const regByEvent = new Map();
        for (const r of regs) regByEvent.set(r.eventId, r);

        const listEl = document.getElementById("events-list");
        if (events.length === 0) {
          listEl.innerHTML = '<p class="muted">No upcoming published events found.</p>';
        } else {
          listEl.innerHTML = events.map((ev) => {
            const existing = regByEvent.get(ev.id);
            let actionHtml = "";
            if (existing) {
              actionHtml = '<span class="pill ' + esc(existing.status.toLowerCase()) + '">Your status: ' + esc(existing.status) + "</span>";
            } else if (ev.remainingPlaces > 0) {
              actionHtml = '<button type="button" class="primary" data-testid="register-btn-' + esc(ev.id) + '" data-action="register" data-id="' + esc(ev.id) + '">Register</button>';
            } else if (ev.remainingWaitlistPlaces > 0) {
              actionHtml = '<button type="button" class="primary" data-testid="waitlist-btn-' + esc(ev.id) + '" data-action="waitlist" data-id="' + esc(ev.id) + '">Join Waitlist</button>';
            } else {
              actionHtml = '<span class="pill cancelled">Full</span>';
            }

            return '<div class="card" style="margin:0;" data-testid="event-card-' + esc(ev.id) + '">' +
              '<div class="row" style="justify-content:space-between;"><strong>' + esc(ev.title) + '</strong><span class="pill published">' + esc(ev.status) + "</span></div>" +
              '<p class="muted" style="margin:8px 0 4px;">Starts: ' + esc(fmtDate(ev.startsAt)) + "</p>" +
              '<p class="muted" style="margin:0 0 4px;">Deadline: ' + esc(fmtDate(ev.registrationDeadline)) + "</p>" +
              '<p class="muted" style="margin:0 0 12px;">Seats: ' + esc(ev.confirmedCount) + "/" + esc(ev.capacity) + " (" + esc(ev.remainingPlaces) + " left) | Waitlist left: " + esc(ev.remainingWaitlistPlaces) + "</p>" +
              actionHtml +
              "</div>";
          }).join("");
        }

        const regsBody = document.getElementById("my-regs-body");
        if (regs.length === 0) {
          regsBody.innerHTML = '<tr><td colspan="4" class="muted">You have no registrations yet.</td></tr>';
        } else {
          regsBody.innerHTML = regs.map((r) => {
            const canCancel = (r.status === "CONFIRMED" || r.status === "WAITLISTED");
            const cancelBtn = canCancel
              ? '<button type="button" class="danger" data-testid="cancel-btn-' + esc(r.id) + '" data-action="cancel" data-id="' + esc(r.id) + '">Cancel</button>'
              : '<span class="muted">-</span>';
            return '<tr data-testid="my-reg-' + esc(r.id) + '">' +
              "<td>" + esc(r.eventTitle) + "</td>" +
              "<td>" + esc(fmtDate(r.eventStartsAt)) + "</td>" +
              '<td><span class="pill ' + esc(r.status.toLowerCase()) + '">' + esc(r.status) + "</span></td>" +
              "<td>" + cancelBtn + "</td>" +
              "</tr>";
          }).join("");
        }
      } catch (err) {
        showAlert(err.message, "error");
      }
    }

    async function registerEvent(eventId) {
      hideAlert();
      try {
        await api("/api/events/" + encodeURIComponent(eventId) + "/registrations", { method: "POST" });
        showAlert("Registration confirmed.", "success");
        await loadParticipantWorkspace();
      } catch (err) {
        showAlert(err.message, "error");
      }
    }

    async function joinWaitlist(eventId) {
      hideAlert();
      try {
        await api("/api/events/" + encodeURIComponent(eventId) + "/waitlist", { method: "POST" });
        showAlert("Added to waiting list.", "success");
        await loadParticipantWorkspace();
      } catch (err) {
        showAlert(err.message, "error");
      }
    }

    async function cancelReg(regId) {
      hideAlert();
      try {
        await api("/api/registrations/" + encodeURIComponent(regId) + "/cancel", { method: "POST" });
        showAlert("Registration cancelled.", "success");
        await loadParticipantWorkspace();
      } catch (err) {
        showAlert(err.message, "error");
      }
    }

    document.getElementById("create-event-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      hideAlert();
      const title = document.getElementById("ev-title").value.trim();
      const startsVal = document.getElementById("ev-starts").value;
      const capacity = Number(document.getElementById("ev-cap").value);
      const deadlineVal = document.getElementById("ev-deadline").value;
      const payload = {
        title,
        startsAt: new Date(startsVal).toISOString(),
        capacity,
      };
      if (deadlineVal) payload.registrationDeadline = new Date(deadlineVal).toISOString();

      try {
        await api("/api/events", { method: "POST", body: JSON.stringify(payload) });
        document.getElementById("ev-title").value = "";
        document.getElementById("ev-deadline").value = "";
        showAlert("Draft event created.", "success");
        await loadOrganizerWorkspace();
      } catch (err) {
        showAlert(err.message, "error");
      }
    });

    async function loadOrganizerWorkspace() {
      try {
        const data = await api("/api/events/mine");
        const events = Array.isArray(data) ? data : (data.events || []);
        const listEl = document.getElementById("org-events-list");
        if (events.length === 0) {
          listEl.innerHTML = '<p class="muted">No events created yet.</p>';
        } else {
          organizerEventsCache.clear();
          listEl.innerHTML = events.map((ev) => {
            organizerEventsCache.set(ev.id, ev);
            const publishBtn = ev.status === "DRAFT"
              ? '<button type="button" class="primary" data-testid="publish-btn-' + esc(ev.id) + '" data-action="publish" data-id="' + esc(ev.id) + '">Publish</button>'
              : "";
            return '<div class="card" style="margin:0;" data-testid="org-event-' + esc(ev.id) + '">' +
              '<div class="row" style="justify-content:space-between;"><strong>' + esc(ev.title) + '</strong><span class="pill ' + esc(ev.status.toLowerCase()) + '">' + esc(ev.status) + "</span></div>" +
              '<p class="muted" style="margin:8px 0 4px;">Starts: ' + esc(fmtDate(ev.startsAt)) + "</p>" +
              '<p class="muted" style="margin:0 0 4px;">Deadline: ' + esc(fmtDate(ev.registrationDeadline)) + "</p>" +
              '<p class="muted" style="margin:0 0 12px;">Confirmed: ' + esc(ev.confirmedCount) + "/" + esc(ev.capacity) + " | Waitlisted: " + esc(ev.waitlistedCount) + "</p>" +
              '<div class="row">' +
                publishBtn +
                '<button type="button" data-testid="edit-btn-' + esc(ev.id) + '" data-action="edit" data-id="' + esc(ev.id) + '">Edit</button>' +
                '<button type="button" data-testid="manage-btn-' + esc(ev.id) + '" data-action="manage" data-id="' + esc(ev.id) + '">Registrations &amp; Report</button>' +
              "</div>" +
              "</div>";
          }).join("");
        }

        if (managedEventId) {
          await openManagePanel(managedEventId);
        }
      } catch (err) {
        showAlert(err.message, "error");
      }
    }

    async function publishEvent(eventId) {
      hideAlert();
      try {
        await api("/api/events/" + encodeURIComponent(eventId) + "/publish", { method: "POST" });
        showAlert("Event published.", "success");
        await loadOrganizerWorkspace();
      } catch (err) {
        showAlert(err.message, "error");
      }
    }

    function openEditPanel(ev) {
      document.getElementById("edit-id").value = ev.id;
      document.getElementById("edit-title").value = ev.title;
      document.getElementById("edit-starts").value = toLocalInput(ev.startsAt);
      document.getElementById("edit-cap").value = ev.capacity;
      document.getElementById("edit-deadline").value = toLocalInput(ev.registrationDeadline);
      document.getElementById("edit-panel").classList.remove("hidden");
    }

    function closeEditPanel() {
      document.getElementById("edit-panel").classList.add("hidden");
    }

    document.getElementById("edit-event-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      hideAlert();
      const id = document.getElementById("edit-id").value;
      const deadlineVal = document.getElementById("edit-deadline").value;
      const payload = {
        title: document.getElementById("edit-title").value.trim(),
        startsAt: new Date(document.getElementById("edit-starts").value).toISOString(),
        capacity: Number(document.getElementById("edit-cap").value),
        registrationDeadline: deadlineVal ? new Date(deadlineVal).toISOString() : null,
      };
      try {
        await api("/api/events/" + encodeURIComponent(id), { method: "PATCH", body: JSON.stringify(payload) });
        showAlert("Event updated.", "success");
        closeEditPanel();
        await loadOrganizerWorkspace();
      } catch (err) {
        showAlert(err.message, "error");
      }
    });

    async function openManagePanel(eventId) {
      managedEventId = eventId;
      hideAlert();
      try {
        const [regsData, report] = await Promise.all([
          api("/api/events/" + encodeURIComponent(eventId) + "/registrations"),
          api("/api/events/" + encodeURIComponent(eventId) + "/attendance"),
        ]);

        document.getElementById("manage-panel").classList.remove("hidden");
        document.getElementById("manage-title").textContent = "Attendance & Registrations — " + report.event.title;

        const s = report.summary;
        document.getElementById("attendance-kpis").innerHTML =
          '<div class="kpi"><div class="label">Confirmed</div><div class="val" data-testid="kpi-confirmed">' + esc(s.confirmedCount) + "</div></div>" +
          '<div class="kpi"><div class="label">Checked In</div><div class="val" data-testid="kpi-checked-in">' + esc(s.checkedInCount) + "</div></div>" +
          '<div class="kpi"><div class="label">Absent</div><div class="val" data-testid="kpi-absent">' + esc(s.absentCount) + "</div></div>" +
          '<div class="kpi"><div class="label">Waitlisted</div><div class="val" data-testid="kpi-waitlisted">' + esc(s.waitlistedCount) + "</div></div>" +
          '<div class="kpi"><div class="label">Cancelled</div><div class="val" data-testid="kpi-cancelled">' + esc(s.cancelledCount) + "</div></div>" +
          '<div class="kpi"><div class="label">Attendance Rate</div><div class="val" data-testid="kpi-rate">' + esc(s.attendanceRate) + "%</div></div>";

        const checkedMap = new Map();
        for (const a of (report.attendees || [])) {
          checkedMap.set(a.registrationId, a.checkedInAt);
        }

        const body = document.getElementById("event-regs-body");
        const regs = regsData.registrations || [];
        const cachedEv = organizerEventsCache.get(eventId);
        const isPublished = !cachedEv || cachedEv.status === "PUBLISHED";
        if (regs.length === 0) {
          body.innerHTML = '<tr><td colspan="4" class="muted">No registrations for this event.</td></tr>';
        } else {
          body.innerHTML = regs.map((r) => {
            const ciAt = checkedMap.get(r.id) || null;
            const ciBadge = ciAt
              ? '<span class="pill checked-in">Checked in</span>'
              : '<span class="muted">Not checked in</span>';
            const ciBtn = (r.status === "CONFIRMED" && !ciAt && isPublished)
              ? '<button type="button" class="primary" data-testid="checkin-btn-' + esc(r.id) + '" data-action="checkin" data-event-id="' + esc(eventId) + '" data-id="' + esc(r.id) + '">Check In</button>'
              : '<span class="muted">-</span>';
            return '<tr data-testid="org-reg-' + esc(r.id) + '">' +
              "<td>" + esc(r.participant.email) + "</td>" +
              '<td><span class="pill ' + esc(r.status.toLowerCase()) + '">' + esc(r.status) + "</span></td>" +
              "<td>" + ciBadge + "</td>" +
              "<td>" + ciBtn + "</td>" +
              "</tr>";
          }).join("");
        }
      } catch (err) {
        showAlert(err.message, "error");
      }
    }

    function closeManagePanel() {
      managedEventId = null;
      document.getElementById("manage-panel").classList.add("hidden");
    }

    async function checkInParticipant(eventId, regId) {
      hideAlert();
      try {
        await api("/api/events/" + encodeURIComponent(eventId) + "/registrations/" + encodeURIComponent(regId) + "/check-in", {
          method: "POST",
        });
        showAlert("Participant checked in.", "success");
        await openManagePanel(eventId);
      } catch (err) {
        showAlert(err.message, "error");
      }
    }

    document.addEventListener("click", (e) => {
      const btn = e.target && e.target.closest ? e.target.closest("button[data-action]") : null;
      if (!btn) return;
      const action = btn.getAttribute("data-action");
      const id = btn.getAttribute("data-id");
      if (action === "register" && id) registerEvent(id);
      else if (action === "waitlist" && id) joinWaitlist(id);
      else if (action === "cancel" && id) cancelReg(id);
      else if (action === "publish" && id) publishEvent(id);
      else if (action === "edit" && id) {
        const ev = organizerEventsCache.get(id);
        if (ev) openEditPanel(ev);
      } else if (action === "manage" && id) openManagePanel(id);
      else if (action === "checkin" && id) {
        const eventId = btn.getAttribute("data-event-id");
        if (eventId) checkInParticipant(eventId, id);
      }
    });

    checkSession();
  </script>
</body>
</html>`;
}
