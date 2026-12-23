(() => {
  const CFG = window.FASPKRT_CONFIG || {};
  const STORAGE_KEY = "faspkrt_2027_entries_v1";
  const SETTINGS_KEY = "faspkrt_2027_settings_v1";

  const state = {
    session: null,
    activeModule: (CFG.modules && CFG.modules[0]?.code) || "BL",
    entries: loadJson(STORAGE_KEY, []),
    settings: Object.assign(
      { appsScriptUrl: CFG.appsScriptUrl || "" },
      loadJson(SETTINGS_KEY, {})
    )
  };

  const el = {
    regionLabel: document.getElementById("regionLabel"),
    editorName: document.getElementById("editorName"),
    netBadge: document.getElementById("netBadge"),
    loginCard: document.getElementById("loginCard"),
    workspace: document.getElementById("workspace"),
    respondentPreset: document.getElementById("respondentPreset"),
    rutaCode: document.getElementById("rutaCode"),
    rutaName: document.getElementById("rutaName"),
    btnStartSession: document.getElementById("btnStartSession"),
    btnSwitchUser: document.getElementById("btnSwitchUser"),
    activeRutaLabel: document.getElementById("activeRutaLabel"),
    activeMetaLabel: document.getElementById("activeMetaLabel"),
    moduleTabs: document.getElementById("moduleTabs"),
    activeModuleTitle: document.getElementById("activeModuleTitle"),
    commodityPreset: document.getElementById("commodityPreset"),
    entryForm: document.getElementById("entryForm"),
    itemName: document.getElementById("itemName"),
    itemQty: document.getElementById("itemQty"),
    itemPrice: document.getElementById("itemPrice"),
    itemSubtotal: document.getElementById("itemSubtotal"),
    itemNote: document.getElementById("itemNote"),
    entriesList: document.getElementById("entriesList"),
    statCount: document.getElementById("statCount"),
    statTotal: document.getElementById("statTotal"),
    statPending: document.getElementById("statPending"),
    btnSyncNow: document.getElementById("btnSyncNow"),
    btnExportJson: document.getElementById("btnExportJson"),
    btnExportCsv: document.getElementById("btnExportCsv"),
    settingsPanel: document.getElementById("settingsPanel"),
    scriptUrlInput: document.getElementById("scriptUrlInput"),
    settingsStatus: document.getElementById("settingsStatus"),
    btnSaveSettings: document.getElementById("btnSaveSettings"),
    btnOpenExternal: document.getElementById("btnOpenExternal"),
    btnCloseSettings: document.getElementById("btnCloseSettings")
  };

  function loadJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveJson(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  function formatRp(num) {
    return "Rp " + Number(num || 0).toLocaleString("id-ID");
  }

  function updateNetworkBadge() {
    const online = navigator.onLine;
    el.netBadge.textContent = online ? "Online" : "Offline Ready";
  }

  function initPresets() {
    el.regionLabel.textContent = CFG.region || "FASPKRT 2027";
    el.editorName.textContent = CFG.editor || "NUR ARIFIN";

    const respondents = CFG.respondents || [];
    el.respondentPreset.innerHTML =
      '<option value="">-- Pilih Responden --</option>' +
      respondents
        .map((r, i) => `<option value="${i}">${r.id} - ${r.name}</option>`)
        .join("");

    el.respondentPreset.addEventListener("change", () => {
      const r = respondents[el.respondentPreset.value];
      if (!r) return;
      el.rutaCode.value = r.id;
      el.rutaName.value = r.name;
    });

    const commodities = CFG.commodities || [];
    el.commodityPreset.innerHTML =
      '<option value="">-- Preset Komoditas --</option>' +
      commodities
        .map((c, i) => `<option value="${i}">${c.name}</option>`)
        .join("");

    el.commodityPreset.addEventListener("change", () => {
      const c = commodities[el.commodityPreset.value];
      if (!c) return;
      el.itemName.value = c.name;
      el.itemPrice.value = c.defaultPrice;
      recalcSubtotal();
    });
  }

  function recalcSubtotal() {
    const qty = parseFloat(el.itemQty.value || "0");
    const price = parseFloat(el.itemPrice.value || "0");
    el.itemSubtotal.value = formatRp(qty * price);
  }

  function renderTabs() {
    const modules = CFG.modules || [];
    el.moduleTabs.innerHTML = modules
      .map(
        (m) =>
          `<button type="button" class="tab ${m.code === state.activeModule ? "active" : ""}" data-code="${m.code}">${m.code}</button>`
      )
      .join("");

    el.moduleTabs.querySelectorAll(".tab").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.activeModule = btn.dataset.code;
        renderTabs();
        renderEntries();
      });
    });

    const active = modules.find((m) => m.code === state.activeModule);
    el.activeModuleTitle.textContent = active
      ? `Modul ${active.code} — ${active.name}`
      : `Modul ${state.activeModule}`;
  }

  function renderEntries() {
    const rutaId = state.session?.code || "";
    const filtered = state.entries.filter(
      (e) => e.rutaCode === rutaId && e.module === state.activeModule
    );

    const totalVal = filtered.reduce((acc, item) => acc + item.subtotal, 0);
    const pendingCount = state.entries.filter((e) => !e.synced).length;

    el.statCount.textContent = String(filtered.length);
    el.statTotal.textContent = formatRp(totalVal);
    el.statPending.textContent = String(pendingCount);

    if (!filtered.length) {
      el.entriesList.innerHTML = '<div class="muted">Belum ada catatan pada modul ini.</div>';
      return;
    }

    el.entriesList.innerHTML = filtered
      .slice()
      .reverse()
      .map(
        (item) => `
          <div class="item">
            <div>
              <strong>${escapeHtml(item.name)}</strong>
              <div class="item-meta">
                ${item.qty} × ${formatRp(item.price)} = <strong>${formatRp(item.subtotal)}</strong>
                · ${item.synced ? "Tersinkron" : "Lokal"}
                ${item.note ? `· ${escapeHtml(item.note)}` : ""}
              </div>
            </div>
            <button type="button" class="btn small ghost" data-del="${item.id}">Hapus</button>
          </div>
        `
      )
      .join("");

    el.entriesList.querySelectorAll("[data-del]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.entries = state.entries.filter((x) => x.id !== btn.dataset.del);
        saveJson(STORAGE_KEY, state.entries);
        renderEntries();
      });
    });
  }

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, (m) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[m]));
  }

  function startSession() {
    const code = el.rutaCode.value.trim();
    const name = el.rutaName.value.trim();
    if (!code || !name) {
      alert("Isi Kode/ID Ruta dan Nama Responden terlebih dahulu.");
      return;
    }
    state.session = { code, name, startedAt: new Date().toISOString() };
    el.activeRutaLabel.textContent = `${code} — ${name}`;
    el.activeMetaLabel.textContent = CFG.region || "Sesi Aktif";
    el.loginCard.classList.add("hidden");
    el.workspace.classList.remove("hidden");
    renderTabs();
    renderEntries();
  }

  function downloadFile(filename, content, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function syncEntries() {
    const url = (state.settings.appsScriptUrl || "").trim();
    if (!url) {
      alert("URL Google Apps Script belum diisi di Pengaturan URL.");
      return;
    }
    const unsynced = state.entries.filter((e) => !e.synced);
    if (!unsynced.length) {
      alert("Semua data sudah tersinkron.");
      return;
    }

    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({ action: "sync_faspkrt_2027", entries: unsynced })
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const ids = new Set(unsynced.map((x) => x.id));
      state.entries = state.entries.map((x) => (ids.has(x.id) ? { ...x, synced: true } : x));
      saveJson(STORAGE_KEY, state.entries);
      renderEntries();
      alert(`Berhasil sinkronisasi ${unsynced.length} catatan.`);
    } catch (err) {
      alert("Gagal sync: " + err.message);
    }
  }

  // Event bindings
  el.itemQty.addEventListener("input", recalcSubtotal);
  el.itemPrice.addEventListener("input", recalcSubtotal);
  el.btnStartSession.addEventListener("click", startSession);
  el.btnSwitchUser.addEventListener("click", () => {
    el.workspace.classList.add("hidden");
    el.loginCard.classList.remove("hidden");
  });

  el.entryForm.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!state.session) return;
    const qty = parseFloat(el.itemQty.value || "0");
    const price = parseFloat(el.itemPrice.value || "0");
    state.entries.push({
      id: "ENT-" + Date.now(),
      rutaCode: state.session.code,
      rutaName: state.session.name,
      module: state.activeModule,
      name: el.itemName.value.trim(),
      qty,
      price,
      subtotal: qty * price,
      note: el.itemNote.value.trim(),
      synced: false,
      createdAt: new Date().toISOString()
    });
    saveJson(STORAGE_KEY, state.entries);
    el.itemName.value = "";
    el.itemNote.value = "";
    el.itemQty.value = "1";
    el.itemPrice.value = "0";
    recalcSubtotal();
    renderEntries();
  });

  el.btnSyncNow.addEventListener("click", syncEntries);

  el.btnExportJson.addEventListener("click", () => {
    downloadFile(
      `faspkrt-2027-${state.session?.code || "data"}.json`,
      JSON.stringify(state.entries, null, 2),
      "application/json"
    );
  });

  el.btnExportCsv.addEventListener("click", () => {
    const header = "id,rutaCode,rutaName,module,name,qty,price,subtotal,synced,note,createdAt";
    const rows = state.entries.map((r) =>
      [r.id, r.rutaCode, r.rutaName, r.module, r.name, r.qty, r.price, r.subtotal, r.synced, r.note, r.createdAt]
        .map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`)
        .join(",")
    );
    downloadFile(
      `faspkrt-2027-${state.session?.code || "data"}.csv`,
      [header, ...rows].join("\n"),
      "text/csv;charset=utf-8"
    );
  });

  const openSettings = () => {
    el.scriptUrlInput.value = state.settings.appsScriptUrl || "";
    el.settingsStatus.textContent = "";
    el.settingsPanel.classList.remove("hidden");
  };
  document.getElementById("btnOpenSettings").addEventListener("click", openSettings);
  document.getElementById("btnOpenSettings2").addEventListener("click", openSettings);
  el.btnCloseSettings.addEventListener("click", () => el.settingsPanel.classList.add("hidden"));
  el.btnSaveSettings.addEventListener("click", () => {
    state.settings.appsScriptUrl = el.scriptUrlInput.value.trim();
    saveJson(SETTINGS_KEY, state.settings);
    el.settingsStatus.textContent = "URL tersimpan di perangkat.";
  });
  el.btnOpenExternal.addEventListener("click", () => {
    const url = el.scriptUrlInput.value.trim();
    if (!url.startsWith("https://")) {
      el.settingsStatus.textContent = "Masukkan URL https:// yang valid.";
      return;
    }
    window.location.href = url;
  });

  window.addEventListener("online", updateNetworkBadge);
  window.addEventListener("offline", updateNetworkBadge);

  initPresets();
  updateNetworkBadge();
  recalcSubtotal();
})();
