(() => {
  const STORAGE_KEY = "rollcall_redline_v1";

  const todayISO = () => {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, "0");
    const d = String(now.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  };

  const offsetISO = (days) => {
    const d = new Date();
    d.setDate(d.getDate() + days);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  };

  const createSeedState = () => {
    const t0 = todayISO();
    const t1 = offsetISO(-1);
    const t2 = offsetISO(-2);

    return {
      activeClassId: "cs-101",
      classes: [
        {
          id: "cs-101",
          name: "CS 101",
          students: [
            { id: "s1", roll: "01", name: "Aarav Mehta" },
            { id: "s2", roll: "02", name: "Diya Nair" },
            { id: "s3", roll: "03", name: "Kabir Verma" },
            { id: "s4", roll: "04", name: "Sana Kulkarni" },
            { id: "s5", roll: "05", name: "Rohan Das" },
            { id: "s6", roll: "06", name: "Meera Joshi" }
          ],
          records: {
            [t2]: { s1: "present", s2: "present", s3: "absent", s4: "present", s5: "late", s6: "present" },
            [t1]: { s1: "present", s2: "late", s3: "present", s4: "present", s5: "present", s6: "absent" },
            [t0]: { s1: "present", s2: "present", s3: "absent", s4: "late", s5: "present" }
          }
        },
        {
          id: "des-204",
          name: "Design 204",
          students: [
            { id: "d1", roll: "11", name: "Tara Sen" },
            { id: "d2", roll: "12", name: "Vivaan Rao" },
            { id: "d3", roll: "13", name: "Ira Menon" },
            { id: "d4", roll: "14", name: "Neel Shah" }
          ],
          records: {
            [t1]: { d1: "present", d2: "present", d3: "present", d4: "absent" },
            [t0]: { d1: "present", d2: "present", d3: "late" }
          }
        }
      ]
    };
  };

  const loadState = () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createSeedState();
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.classes) || parsed.classes.length === 0) {
        return createSeedState();
      }
      return parsed;
    } catch {
      return createSeedState();
    }
  };

  let state = loadState();
  let selectedDate = todayISO();
  let activeFilter = "all";
  let searchQuery = "";
  let inspectedStudentId = null;

  const saveState = () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  };

  const getActiveClass = () =>
    state.classes.find((c) => c.id === state.activeClassId) || state.classes[0];

  const getStatus = (cls, date, studentId) =>
    (cls.records[date] && cls.records[date][studentId]) || "unmarked";

  const setStatus = (studentId, status) => {
    const cls = getActiveClass();
    if (!cls.records[selectedDate]) cls.records[selectedDate] = {};
    const current = cls.records[selectedDate][studentId];
    if (current === status) {
      delete cls.records[selectedDate][studentId];
    } else {
      cls.records[selectedDate][studentId] = status;
    }
    saveState();
    render();
  };

  const getOverallRate = (cls, studentId) => {
    const dates = Object.keys(cls.records);
    let marked = 0;
    let attended = 0;
    for (const d of dates) {
      const st = cls.records[d][studentId];
      if (!st) continue;
      marked += 1;
      if (st === "present" || st === "late") attended += 1;
    }
    if (marked === 0) return null;
    return Math.round((attended / marked) * 100);
  };

  const formatDateLabel = (iso) => {
    if (iso === todayISO()) return "Today";
    const [y, m, d] = iso.split("-").map(Number);
    const dt = new Date(y, m - 1, d);
    return dt.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
  };

  // DOM References
  const classSelect = document.getElementById("class-select");
  const dateInput = document.getElementById("date-input");
  const cohortChip = document.getElementById("cohort-count-chip");
  const heroDateLabel = document.getElementById("hero-date-label");
  const heroRate = document.getElementById("hero-rate");
  const statPresent = document.getElementById("stat-present");
  const statAbsent = document.getElementById("stat-absent");
  const statLate = document.getElementById("stat-late");
  const statUnmarked = document.getElementById("stat-unmarked");
  const searchInput = document.getElementById("search-input");
  const rosterList = document.getElementById("roster-list");
  const emptyState = document.getElementById("empty-state");
  const bioOrganism = document.getElementById("bio-organism");
  const bioCaption = document.getElementById("bio-caption");
  const scrollProgress = document.getElementById("scroll-progress");
  const filterChips = Array.from(document.querySelectorAll("[data-filter]"));

  const studentModal = document.getElementById("student-modal");
  const studentForm = document.getElementById("student-form");
  const studentNameInput = document.getElementById("student-name");
  const studentRollInput = document.getElementById("student-roll");

  const classModal = document.getElementById("class-modal");
  const classForm = document.getElementById("class-form");
  const classNameInput = document.getElementById("class-name");

  const historyModal = document.getElementById("history-modal");
  const historyName = document.getElementById("history-name");
  const historyRoll = document.getElementById("history-roll");
  const historySummary = document.getElementById("history-summary");
  const historyList = document.getElementById("history-list");

  const renderClassOptions = () => {
    classSelect.innerHTML = "";
    for (const cls of state.classes) {
      const opt = document.createElement("option");
      opt.value = cls.id;
      opt.textContent = cls.name;
      if (cls.id === state.activeClassId) opt.selected = true;
      classSelect.appendChild(opt);
    }
  };

  const renderHero = (cls) => {
    const total = cls.students.length;
    let present = 0;
    let absent = 0;
    let late = 0;
    let unmarked = 0;

    for (const s of cls.students) {
      const st = getStatus(cls, selectedDate, s.id);
      if (st === "present") present += 1;
      else if (st === "absent") absent += 1;
      else if (st === "late") late += 1;
      else unmarked += 1;
    }

    const marked = present + absent + late;
    const rate = marked > 0 ? Math.round(((present + late) / marked) * 100) : 0;

    cohortChip.textContent = `${total} ${total === 1 ? "student" : "students"}`;
    heroDateLabel.textContent = `${cls.name} · ${formatDateLabel(selectedDate)}`;
    heroRate.textContent = `${rate}%`;
    statPresent.textContent = present;
    statAbsent.textContent = absent;
    statLate.textContent = late;
    statUnmarked.textContent = unmarked;

    renderBiomorphism(cls, rate, total);
  };

  const buildBlobPath = (cx, cy, rx, ry, pointsCount, seed, wobble) => {
    const pts = [];
    for (let i = 0; i < pointsCount; i += 1) {
      const angle = (i / pointsCount) * Math.PI * 2;
      const wave =
        Math.sin(angle * 2 + seed) * wobble * 0.6 +
        Math.cos(angle * 3 - seed * 1.3) * wobble * 0.4;
      pts.push({
        x: cx + Math.cos(angle) * (rx + wave),
        y: cy + Math.sin(angle) * (ry + wave)
      });
    }

    let d = "";
    const n = pts.length;
    for (let i = 0; i < n; i += 1) {
      const p0 = pts[(i - 1 + n) % n];
      const p1 = pts[i];
      const p2 = pts[(i + 1) % n];
      const p3 = pts[(i + 2) % n];
      if (i === 0) d += `M ${p1.x.toFixed(1)} ${p1.y.toFixed(1)} `;
      const c1x = p1.x + (p2.x - p0.x) / 6;
      const c1y = p1.y + (p2.y - p0.y) / 6;
      const c2x = p2.x - (p3.x - p1.x) / 6;
      const c2y = p2.y - (p3.y - p1.y) / 6;
      d += `C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)} `;
    }
    return `${d}Z`;
  };

  const bioState = {
    outerMembrane: null,
    innerMembrane: null,
    nodes: [],
    seed: 0,
    wobble: 8,
    scrollPhase: 0,
    pointer: { x: 140, y: 110, active: false },
    rafId: null
  };

  const prefersReducedMotion = () =>
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const updateBioFrame = (timeMs) => {
    const t = timeMs * 0.0012;
    if (bioState.outerMembrane && bioState.innerMembrane) {
      bioState.outerMembrane.setAttribute(
        "d",
        buildBlobPath(
          140,
          110,
          114,
          88,
          10,
          bioState.seed + 1.1 + t * 0.7 + bioState.scrollPhase,
          bioState.wobble * 0.9
        )
      );
      bioState.innerMembrane.setAttribute(
        "d",
        buildBlobPath(
          140,
          110,
          96,
          74,
          10,
          bioState.seed - t * 0.9 - bioState.scrollPhase * 1.2,
          bioState.wobble
        )
      );
    }

    for (const node of bioState.nodes) {
      const driftX = Math.sin(t * 1.1 + node.phase) * 4.5;
      const driftY = Math.cos(t * 0.95 + node.phase * 1.3) * 4.5;
      let cx = node.baseX + driftX;
      let cy = node.baseY + driftY;

      if (bioState.pointer.active) {
        const dx = cx - bioState.pointer.x;
        const dy = cy - bioState.pointer.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 0.1 && dist < 72) {
          const push = ((72 - dist) / 72) * 14;
          cx += (dx / dist) * push;
          cy += (dy / dist) * push;
        }
      }

      node.el.setAttribute(
        "d",
        buildBlobPath(cx, cy, node.cellR, node.cellR * 0.9, 6, node.phase + t * 1.4, 2.4)
      );
    }
  };

  const ensureBioLoop = () => {
    if (prefersReducedMotion() || bioState.rafId !== null) return;
    const tick = (now) => {
      updateBioFrame(now);
      bioState.rafId = requestAnimationFrame(tick);
    };
    bioState.rafId = requestAnimationFrame(tick);
  };

  bioOrganism.addEventListener("pointermove", (e) => {
    const rect = bioOrganism.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    bioState.pointer.x = ((e.clientX - rect.left) / rect.width) * 280;
    bioState.pointer.y = ((e.clientY - rect.top) / rect.height) * 220;
    bioState.pointer.active = true;
  });

  bioOrganism.addEventListener("pointerleave", () => {
    bioState.pointer.active = false;
  });

  const renderBiomorphism = (cls, rate, total) => {
    const SVG_NS = "http://www.w3.org/2000/svg";
    bioOrganism.innerHTML = "";

    bioState.seed = (rate + total * 7) * 0.13;
    bioState.wobble = 6 + ((100 - rate) / 100) * 10;

    const outerMembrane = document.createElementNS(SVG_NS, "path");
    outerMembrane.setAttribute("class", "bio-membrane-outer");

    const innerMembrane = document.createElementNS(SVG_NS, "path");
    innerMembrane.setAttribute("class", "bio-membrane");

    bioState.outerMembrane = outerMembrane;
    bioState.innerMembrane = innerMembrane;
    bioState.nodes = [];

    bioOrganism.append(outerMembrane, innerMembrane);

    // Golden-angle phyllotaxis cell colony: one living cell per student
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    const maxR = 64;
    const n = cls.students.length;

    cls.students.forEach((student, idx) => {
      const status = getStatus(cls, selectedDate, student.id);
      const r = n <= 1 ? 0 : Math.sqrt((idx + 0.5) / n) * maxR;
      const theta = idx * goldenAngle;
      const baseX = 140 + Math.cos(theta) * r * 1.15;
      const baseY = 110 + Math.sin(theta) * r * 0.9;
      const cellR = n > 14 ? 8 : n > 8 ? 11 : 14;

      const cell = document.createElementNS(SVG_NS, "path");
      cell.setAttribute("class", "bio-cell-node");

      if (status === "present") {
        cell.setAttribute("fill", "#1c1b1a");
        cell.setAttribute("stroke", "#1c1b1a");
        cell.setAttribute("stroke-width", "1.5");
      } else if (status === "absent") {
        cell.setAttribute("fill", "#e33529");
        cell.setAttribute("stroke", "#e33529");
        cell.setAttribute("stroke-width", "1.5");
      } else if (status === "late") {
        cell.setAttribute("fill", "#f3f3e9");
        cell.setAttribute("stroke", "#e33529");
        cell.setAttribute("stroke-width", "2");
      } else {
        cell.setAttribute("fill", "#f3f3e9");
        cell.setAttribute("stroke", "#1c1b1a");
        cell.setAttribute("stroke-width", "1");
        cell.setAttribute("stroke-dasharray", "3 2");
      }

      const title = document.createElementNS(SVG_NS, "title");
      title.textContent = `${student.name} — ${status}`;
      cell.appendChild(title);
      cell.addEventListener("click", () => openHistory(student.id));
      bioOrganism.appendChild(cell);

      bioState.nodes.push({
        el: cell,
        baseX,
        baseY,
        cellR,
        phase: idx * 0.95
      });
    });

    updateBioFrame(performance.now());
    ensureBioLoop();
    bioCaption.textContent = `${n} ${n === 1 ? "cell" : "cells"}`;
  };

  const buildStatusButton = (studentId, value, label, currentStatus) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "status-btn";
    if (currentStatus === value) btn.classList.add(`active-${value}`);
    btn.textContent = label;
    btn.setAttribute("aria-pressed", String(currentStatus === value));
    btn.addEventListener("click", () => setStatus(studentId, value));
    return btn;
  };

  const revealedStudentIds = new Set();

  const revealObserver =
    "IntersectionObserver" in window && !prefersReducedMotion()
      ? new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (!entry.isIntersecting) return;
              entry.target.classList.add("is-visible");
              if (entry.target.dataset.studentId) {
                revealedStudentIds.add(entry.target.dataset.studentId);
              }
              revealObserver.unobserve(entry.target);
            });
          },
          { threshold: 0.08, rootMargin: "0px 0px -24px 0px" }
        )
      : null;

  const observeReveal = (el, delayMs = 0) => {
    el.classList.add("scroll-reveal");
    if (!revealObserver) {
      el.classList.add("is-visible");
      return;
    }
    el.style.transitionDelay = `${delayMs}ms`;
    revealObserver.observe(el);
  };

  const updateScrollEffects = () => {
    const doc = document.documentElement;
    const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
    const ratio = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    if (scrollProgress) {
      scrollProgress.style.width = `${(ratio * 100).toFixed(2)}%`;
    }
    if (!prefersReducedMotion()) {
      const navProgress = Math.min(1, Math.max(0, window.scrollY / 240));
      doc.style.setProperty("--scroll-shift", Math.min(1, window.scrollY / 320).toFixed(3));
      doc.style.setProperty("--nav-scroll-scale", (1 - navProgress * 0.18).toFixed(3));
      doc.style.setProperty("--nav-scroll-opacity", (1 - navProgress * 0.22).toFixed(3));
      bioState.scrollPhase = window.scrollY * 0.008;
    }
  };

  window.addEventListener("scroll", updateScrollEffects, { passive: true });

  [
    document.querySelector(".toolbar"),
    document.querySelector(".roster-header"),
    document.querySelector(".footer")
  ].forEach((section, idx) => {
    if (section) observeReveal(section, idx * 60);
  });

  const renderRoster = (cls) => {
    const q = searchQuery.trim().toLowerCase();
    const visible = cls.students.filter((s) => {
      const st = getStatus(cls, selectedDate, s.id);
      if (activeFilter !== "all" && st !== activeFilter) return false;
      if (q && !s.name.toLowerCase().includes(q) && !s.roll.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });

    rosterList.innerHTML = "";
    emptyState.hidden = visible.length > 0;

    const getInitials = (name) =>
      name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0].toUpperCase())
        .join("") || "?";

    visible.forEach((s, index) => {
      const current = getStatus(cls, selectedDate, s.id);
      const rate = getOverallRate(cls, s.id);

      const li = document.createElement("li");
      li.className = "student-card";
      li.dataset.studentId = s.id;
      if (revealedStudentIds.has(s.id) || !revealObserver) {
        li.classList.add("scroll-reveal", "is-visible");
      } else {
        observeReveal(li, Math.min(index, 6) * 45);
      }

      const info = document.createElement("div");
      info.className = "student-info";

      const cell = document.createElement("span");
      cell.className = `student-cell cell-${current}`;
      cell.style.animationDelay = `${(index % 6) * -1.4}s`;
      cell.textContent = getInitials(s.name);
      cell.setAttribute("aria-hidden", "true");

      const roll = document.createElement("span");
      roll.className = "student-roll";
      roll.textContent = `#${s.roll}`;

      const nameBtn = document.createElement("button");
      nameBtn.type = "button";
      nameBtn.className = "student-name-btn";
      nameBtn.textContent = s.name;
      nameBtn.addEventListener("click", () => openHistory(s.id));

      info.append(cell, roll, nameBtn);

      const controls = document.createElement("div");
      controls.className = "student-controls";

      const rateChip = document.createElement("span");
      rateChip.className = "chip";
      rateChip.textContent = rate === null ? "No history" : `${rate}% overall`;

      const statusGroup = document.createElement("div");
      statusGroup.className = "status-group";
      statusGroup.append(
        buildStatusButton(s.id, "present", "Present", current),
        buildStatusButton(s.id, "absent", "Absent", current),
        buildStatusButton(s.id, "late", "Late", current)
      );

      controls.append(rateChip, statusGroup);
      li.append(info, controls);
      rosterList.appendChild(li);
    });
  };

  const openHistory = (studentId) => {
    const cls = getActiveClass();
    const student = cls.students.find((s) => s.id === studentId);
    if (!student) return;

    inspectedStudentId = studentId;
    historyName.textContent = student.name;
    historyRoll.textContent = `${cls.name} · #${student.roll}`;

    const dates = Object.keys(cls.records).sort((a, b) => b.localeCompare(a));
    let p = 0;
    let a = 0;
    let l = 0;

    historyList.innerHTML = "";
    for (const d of dates) {
      const st = cls.records[d][studentId];
      if (!st) continue;
      if (st === "present") p += 1;
      if (st === "absent") a += 1;
      if (st === "late") l += 1;

      const li = document.createElement("li");
      li.className = "history-item";
      const dateSpan = document.createElement("span");
      dateSpan.textContent = formatDateLabel(d);
      const statusSpan = document.createElement("span");
      statusSpan.className = "chip";
      statusSpan.textContent = st.charAt(0).toUpperCase() + st.slice(1);
      li.append(dateSpan, statusSpan);
      historyList.appendChild(li);
    }

    if (historyList.children.length === 0) {
      const empty = document.createElement("li");
      empty.className = "history-item";
      empty.textContent = "No attendance recorded yet.";
      historyList.appendChild(empty);
    }

    historySummary.innerHTML = "";
    [
      `Present: ${p}`,
      `Absent: ${a}`,
      `Late: ${l}`
    ].forEach((txt) => {
      const chip = document.createElement("span");
      chip.className = "chip";
      chip.textContent = txt;
      historySummary.appendChild(chip);
    });

    historyModal.showModal();
  };

  const render = () => {
    const cls = getActiveClass();
    state.activeClassId = cls.id;
    dateInput.value = selectedDate;
    renderClassOptions();
    renderHero(cls);
    renderRoster(cls);
  };

  // Event Listeners
  classSelect.addEventListener("change", () => {
    state.activeClassId = classSelect.value;
    saveState();
    render();
  });

  dateInput.addEventListener("change", () => {
    if (dateInput.value) {
      selectedDate = dateInput.value;
      render();
    }
  });

  searchInput.addEventListener("input", () => {
    searchQuery = searchInput.value;
    renderRoster(getActiveClass());
  });

  filterChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      activeFilter = chip.dataset.filter;
      filterChips.forEach((c) => c.classList.toggle("chip-active", c === chip));
      renderRoster(getActiveClass());
    });
  });

  document.getElementById("mark-all-btn").addEventListener("click", () => {
    const cls = getActiveClass();
    if (!cls.records[selectedDate]) cls.records[selectedDate] = {};
    for (const s of cls.students) {
      cls.records[selectedDate][s.id] = "present";
    }
    saveState();
    render();
  });

  document.getElementById("clear-day-btn").addEventListener("click", () => {
    const cls = getActiveClass();
    delete cls.records[selectedDate];
    saveState();
    render();
  });

  document.getElementById("add-student-btn").addEventListener("click", () => {
    studentForm.reset();
    studentModal.showModal();
    studentNameInput.focus();
  });

  studentForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = studentNameInput.value.trim();
    const roll = studentRollInput.value.trim();
    if (!name || !roll) return;

    const cls = getActiveClass();
    cls.students.push({
      id: `stu_${Date.now()}`,
      roll,
      name
    });
    saveState();
    studentModal.close();
    render();
  });

  document.getElementById("add-class-btn").addEventListener("click", () => {
    classForm.reset();
    classModal.showModal();
    classNameInput.focus();
  });

  classForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = classNameInput.value.trim();
    if (!name) return;

    const id = `cls_${Date.now()}`;
    state.classes.push({
      id,
      name,
      students: [],
      records: {}
    });
    state.activeClassId = id;
    saveState();
    classModal.close();
    render();
  });

  document.getElementById("delete-student-btn").addEventListener("click", () => {
    if (!inspectedStudentId) return;
    const cls = getActiveClass();
    cls.students = cls.students.filter((s) => s.id !== inspectedStudentId);
    for (const d of Object.keys(cls.records)) {
      delete cls.records[d][inspectedStudentId];
    }
    inspectedStudentId = null;
    saveState();
    historyModal.close();
    render();
  });

  document.getElementById("export-btn").addEventListener("click", () => {
    const cls = getActiveClass();
    const rows = [["Class", "Date", "Roll ID", "Student", "Status"]];
    for (const s of cls.students) {
      rows.push([cls.name, selectedDate, s.roll, s.name, getStatus(cls, selectedDate, s.id)]);
    }
    const csv = rows
      .map((r) => r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${cls.name.toLowerCase().replace(/\s+/g, "-")}-${selectedDate}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  });

  document.getElementById("reset-demo-btn").addEventListener("click", () => {
    state = createSeedState();
    selectedDate = todayISO();
    activeFilter = "all";
    searchQuery = "";
    searchInput.value = "";
    filterChips.forEach((c) => c.classList.toggle("chip-active", c.dataset.filter === "all"));
    saveState();
    render();
  });

  document.querySelectorAll("[data-close]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.getElementById(btn.dataset.close).close();
    });
  });

  render();
  updateScrollEffects();
})();
