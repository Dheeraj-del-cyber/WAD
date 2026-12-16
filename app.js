(() => {
  "use strict";

  const STORAGE_KEY = "classmate_attendance_v1";
  const DEFAULT_THRESHOLD = 75;
  const MAX_CLASS_COUNT = 100000;
  let state = { threshold: DEFAULT_THRESHOLD, subjects: [] };
  let pendingImport = [];
  let activeSubjectId = null;
  let parserPromises = {};

  const byId = (id) => document.getElementById(id);
  const subjectList = byId("subject-list");
  const emptyState = byId("empty-state");
  const subjectDialog = byId("subject-dialog");
  const subjectForm = byId("subject-form");
  const importDialog = byId("import-dialog");
  const importForm = byId("import-form");
  const importStatus = byId("import-status");
  const formError = byId("form-error");
  const importError = byId("import-error");
  const attendedInput = byId("attended-input");
  const missedInput = byId("missed-input");
  const thresholdInput = byId("threshold-input");

  const showImportStatus = (message, isError) => {
    importStatus.textContent = message;
    importStatus.classList.toggle("status-error", Boolean(isError));
  };

  const loadState = () => {
    let raw;
    try {
      raw = localStorage.getItem(STORAGE_KEY);
    } catch (error) {
      showImportStatus("Browser storage is unavailable. Your changes may not be saved.", true);
      return;
    }
    if (!raw) return;

    try {
      const saved = JSON.parse(raw);
      if (!saved || !Array.isArray(saved.subjects)) {
        throw new Error("Saved attendance data has an unexpected format.");
      }
      const subjects = saved.subjects.filter((subject) =>
        subject &&
        typeof subject.id === "string" &&
        typeof subject.name === "string" &&
        Number.isSafeInteger(subject.attended) &&
        Number.isSafeInteger(subject.missed) &&
        subject.attended >= 0 &&
        subject.missed >= 0
      );
      const threshold = Number(saved.threshold);
      state = {
        subjects,
        threshold: Number.isInteger(threshold) && threshold >= 1 && threshold <= 100
          ? threshold
          : DEFAULT_THRESHOLD
      };
      if (subjects.length !== saved.subjects.length) {
        showImportStatus("Some invalid saved entries were skipped.", true);
      }
    } catch (error) {
      showImportStatus("Saved attendance data could not be read. Add your subjects again.", true);
    }
  };

  const saveState = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      return true;
    } catch (error) {
      showImportStatus("Could not save your changes in this browser. Check available storage.", true);
      return false;
    }
  };

  const getPercentage = (subject) => {
    const total = subject.attended + subject.missed;
    return total === 0 ? null : (subject.attended / total) * 100;
  };

  const formatPercentage = (value) => `${Math.round(value)}%`;
  const createId = () => window.crypto && typeof window.crypto.randomUUID === "function"
    ? window.crypto.randomUUID()
    : `subject-${Date.now()}-${Math.random().toString(36).slice(2)}`;

  const getSafeMisses = (subject) => {
    const total = subject.attended + subject.missed;
    if (total === 0 || subject.attended === 0) return 0;
    return Math.max(
      0,
      Math.floor((subject.attended * 100) / state.threshold - total + 1e-9)
    );
  };

  const getClassesToRecover = (subject) => {
    if (state.threshold === 100) return null;
    const needed = (state.threshold * (subject.attended + subject.missed) / 100 - subject.attended) /
      (1 - state.threshold / 100);
    return Math.max(0, Math.ceil(needed - 1e-9));
  };

  const makeAttendanceMessage = (subject) => {
    const percentage = getPercentage(subject);
    if (percentage === null) return { text: "Add attendance to see your allowance", className: "" };
    if (percentage < state.threshold) {
      if (state.threshold === 100 && subject.missed > 0) {
        return { text: "Attend every class to reach 100%", className: "low" };
      }
      const count = getClassesToRecover(subject);
      return {
        text: `Attend ${count} ${count === 1 ? "class" : "classes"} to reach ${state.threshold}%`,
        className: "low"
      };
    }
    const count = getSafeMisses(subject);
    if (count === 0) {
      return { text: `At your ${state.threshold}% minimum`, className: "warning" };
    }
    return {
      text: `You can miss ${count} more ${count === 1 ? "class" : "classes"}`,
      className: ""
    };
  };

  const createIconButton = (label, text, className, action) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `icon-button${className ? ` ${className}` : ""}`;
    button.textContent = text;
    button.setAttribute("aria-label", label);
    button.title = label;
    button.addEventListener("click", action);
    return button;
  };

  const render = () => {
    subjectList.replaceChildren();
    emptyState.hidden = state.subjects.length > 0;
    byId("subject-count").textContent = String(state.subjects.length);
    byId("subject-count-label").textContent = String(state.subjects.length);
    thresholdInput.value = String(state.threshold);

    for (const subject of state.subjects) {
      const percentage = getPercentage(subject);
      const message = makeAttendanceMessage(subject);
      const card = document.createElement("article");
      card.className = "subject-card";

      const top = document.createElement("div");
      top.className = "subject-top";
      const details = document.createElement("div");
      const title = document.createElement("h3");
      title.className = "subject-title";
      title.textContent = subject.name;
      const counts = document.createElement("p");
      counts.className = "subject-counts";
      counts.textContent = `${subject.attended} attended · ${subject.missed} missed`;
      details.append(title, counts);

      const actions = document.createElement("div");
      actions.className = "subject-actions";
      actions.append(
        createIconButton(`Edit ${subject.name}`, "✎", "", () => openSubjectDialog(subject)),
        createIconButton(`Delete ${subject.name}`, "×", "delete", () => deleteSubject(subject.id))
      );
      top.append(details, actions);

      const metrics = document.createElement("div");
      metrics.className = "subject-metrics";
      const percentageBlock = document.createElement("div");
      const percentageValue = document.createElement("strong");
      percentageValue.className = "percentage";
      percentageValue.textContent = percentage === null ? "—" : formatPercentage(percentage);
      const percentageCaption = document.createElement("span");
      percentageCaption.className = "percentage-caption";
      percentageCaption.textContent = "attendance";
      percentageBlock.append(percentageValue, percentageCaption);

      const track = document.createElement("div");
      track.className = "progress-track";
      track.setAttribute("role", "progressbar");
      track.setAttribute("aria-label", `${subject.name} attendance`);
      track.setAttribute("aria-valuemin", "0");
      track.setAttribute("aria-valuemax", "100");
      track.setAttribute("aria-valuenow", String(Math.round(percentage || 0)));
      const fill = document.createElement("div");
      fill.className = "progress-fill";
      fill.style.width = `${Math.max(0, Math.min(100, percentage || 0))}%`;
      track.append(fill);

      const messageElement = document.createElement("div");
      messageElement.className = `attendance-message${message.className ? ` ${message.className}` : ""}`;
      messageElement.textContent = message.text;
      metrics.append(percentageBlock, track, messageElement);
      card.append(top, metrics);
      subjectList.append(card);
    }
  };

  const openSubjectDialog = (subject) => {
    activeSubjectId = subject ? subject.id : null;
    formError.textContent = "";
    byId("form-title").textContent = subject ? "Edit subject" : "Add a subject";
    byId("form-eyebrow").textContent = subject ? "UPDATE SUBJECT DETAILS" : "SUBJECT DETAILS";
    byId("save-subject-button").textContent = subject ? "Save changes" : "Save subject";
    byId("subject-id").value = subject ? subject.id : "";
    byId("subject-name").value = subject ? subject.name : "";
    attendedInput.value = subject ? String(subject.attended) : "0";
    missedInput.value = subject ? String(subject.missed) : "0";
    updatePercentagePreview();
    subjectDialog.showModal();
    byId("subject-name").focus();
  };

  const readCount = (input) => {
    const value = Number(input.value);
    if (!Number.isSafeInteger(value) || value < 0 || value > MAX_CLASS_COUNT) return null;
    return value;
  };

  const updatePercentagePreview = () => {
    const attended = readCount(attendedInput);
    const missed = readCount(missedInput);
    if (attended === null || missed === null) {
      byId("percentage-preview").textContent = "—";
      return;
    }
    const total = attended + missed;
    byId("percentage-preview").textContent = total === 0
      ? "No classes recorded"
      : formatPercentage((attended / total) * 100);
  };

  const deleteSubject = (id) => {
    const subject = state.subjects.find((entry) => entry.id === id);
    if (!subject || !window.confirm(`Remove ${subject.name} and its attendance data?`)) return;
    state.subjects = state.subjects.filter((entry) => entry.id !== id);
    saveState();
    render();
  };

  const validateName = (name, excludedId) => {
    if (!name) return "Enter a subject name.";
    if (state.subjects.some((subject) =>
      subject.id !== excludedId && subject.name.toLowerCase() === name.toLowerCase()
    )) return "A subject with this name is already in your list.";
    return "";
  };

  const loadScript = (url, key) => {
    if (window[key]) return Promise.resolve(window[key]);
    if (parserPromises[key]) return parserPromises[key];
    parserPromises[key] = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = url;
      script.crossOrigin = "anonymous";
      script.onload = () => {
        if (window[key]) resolve(window[key]);
        else {
          delete parserPromises[key];
          reject(new Error("The document reader did not initialize."));
        }
      };
      script.onerror = () => {
        delete parserPromises[key];
        reject(new Error("Could not load the document reader. Check your internet connection and try again."));
      };
      document.head.append(script);
    });
    return parserPromises[key];
  };

  const getPdfText = async (file) => {
    const pdfjs = await loadScript(
      "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js",
      "pdfjsLib"
    );
    pdfjs.GlobalWorkerOptions.workerSrc =
      "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
    const bytes = new Uint8Array(await file.arrayBuffer());
    const pdf = await pdfjs.getDocument({ data: bytes }).promise;
    const pages = [];
    for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
      const page = await pdf.getPage(pageNumber);
      const content = await page.getTextContent();
      const lines = new Map();
      for (const item of content.items) {
        if (!("str" in item)) continue;
        const y = Math.round(item.transform[5] / 3) * 3;
        if (!lines.has(y)) lines.set(y, []);
        lines.get(y).push(item.str);
      }
      pages.push(Array.from(lines.keys()).sort((a, b) => b - a)
        .map((y) => lines.get(y).join(" ")).join("\n"));
    }
    return pages.join("\n");
  };

  const getDocxText = async (file) => {
    const mammoth = await loadScript(
      "https://cdnjs.cloudflare.com/ajax/libs/mammoth/1.8.0/mammoth.browser.min.js",
      "mammoth"
    );
    const result = await mammoth.extractRawText({ arrayBuffer: await file.arrayBuffer() });
    return result.value;
  };

  const cleanSubjectName = (value) => value
    .replace(/^\s*(?:subject\s*[:\-]\s*)/i, "")
    .replace(/^[\d.)\s-]+/, "")
    .replace(/[\s:;,\-]+$/, "")
    .trim();

  const parseAttendanceText = (text) => {
    const candidates = new Map();
    const lines = text.split(/\r?\n/).map((line) => line.replace(/\s+/g, " ").trim()).filter(Boolean);

    const addCandidate = (nameText, attended, missed, estimated) => {
      const name = cleanSubjectName(nameText);
      if (!name || name.length > 80 || name.length < 2) return;
      if (/^(subject|course|attendance|percentage|attended|missed|total|semester|student|name)$/i.test(name)) return;
      if (!Number.isSafeInteger(attended) || !Number.isSafeInteger(missed)) return;
      if (attended < 0 || missed < 0 || attended > MAX_CLASS_COUNT || missed > MAX_CLASS_COUNT) return;
      const key = name.toLowerCase();
      if (!candidates.has(key)) candidates.set(key, { name, attended, missed, estimated });
    };

    for (const line of lines) {
      let match = line.match(/^(.+?)(?:\s*[:|,]\s*|\s+)(\d{1,5})\s*\/\s*(\d{1,5})\s*$/);
      if (match) {
        const attended = Number(match[2]);
        const total = Number(match[3]);
        if (attended <= total) addCandidate(match[1], attended, total - attended, false);
        continue;
      }

      match = line.match(/^(.+?)\s+(?:attended\s*[:=]?\s*)(\d{1,5}).*?(?:missed|absent)\s*[:=]?\s*(\d{1,5})/i);
      if (match) {
        addCandidate(match[1], Number(match[2]), Number(match[3]), false);
        continue;
      }

      match = line.match(/^(.+?)\s+(\d{1,5})\s+(\d{1,5})\s+(\d{1,3}(?:\.\d+)?)\s*%$/);
      if (match) {
        const attended = Number(match[2]);
        const otherCount = Number(match[3]);
        const percentage = Number(match[4]);
        if (otherCount >= attended && Math.round((attended / otherCount) * 100) === Math.round(percentage)) {
          addCandidate(match[1], attended, otherCount - attended, false);
        } else if (Math.round((attended / (attended + otherCount)) * 100) === Math.round(percentage)) {
          addCandidate(match[1], attended, otherCount, false);
        }
        continue;
      }

      match = line.match(/^(.+?)\s+(\d{1,3}(?:\.\d+)?)\s*%$/);
      if (match) {
        const percentage = Number(match[2]);
        if (percentage >= 0 && percentage <= 100) {
          addCandidate(match[1], Math.round(percentage), 100 - Math.round(percentage), true);
        }
      }
    }

    return Array.from(candidates.values());
  };

  const addImportRow = (subject) => {
    const row = document.createElement("div");
    row.className = "import-row";

    const fields = [
      { label: "Subject", value: subject.name, type: "text", min: null },
      { label: "Attended", value: subject.attended, type: "number", min: "0" },
      { label: "Missed", value: subject.missed, type: "number", min: "0" }
    ];
    for (const field of fields) {
      const wrapper = document.createElement("div");
      const label = document.createElement("label");
      label.className = "field-label";
      label.textContent = field.label;
      const input = document.createElement("input");
      input.className = "text-input import-value";
      input.type = field.type;
      input.value = String(field.value);
      input.required = true;
      if (field.min !== null) {
        input.min = field.min;
        input.step = "1";
        input.dataset.count = "true";
      }
      label.htmlFor = `import-${Math.random().toString(36).slice(2)}`;
      input.id = label.htmlFor;
      wrapper.append(label, input);
      row.append(wrapper);
    }
    row.append(createIconButton("Remove imported row", "×", "delete", () => row.remove()));
    byId("import-rows").append(row);
  };

  byId("add-subject-button").addEventListener("click", () => openSubjectDialog(null));
  byId("empty-add-button").addEventListener("click", () => openSubjectDialog(null));
  [attendedInput, missedInput].forEach((input) => input.addEventListener("input", updatePercentagePreview));

  subjectForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = byId("subject-name").value.trim();
    const attended = readCount(attendedInput);
    const missed = readCount(missedInput);
    const error = validateName(name, activeSubjectId);
    if (error) {
      formError.textContent = error;
      return;
    }
    if (attended === null || missed === null) {
      formError.textContent = `Enter whole class counts from 0 to ${MAX_CLASS_COUNT}.`;
      return;
    }
    if (activeSubjectId) {
      const subject = state.subjects.find((entry) => entry.id === activeSubjectId);
      if (!subject) {
        formError.textContent = "This subject is no longer available. Close and try again.";
        return;
      }
      Object.assign(subject, { name, attended, missed });
    } else {
      state.subjects.push({ id: createId(), name, attended, missed });
    }
    saveState();
    subjectDialog.close();
    render();
  });

  thresholdInput.addEventListener("change", () => {
    const threshold = Number(thresholdInput.value);
    if (!Number.isInteger(threshold) || threshold < 1 || threshold > 100) {
      thresholdInput.value = String(state.threshold);
      showImportStatus("Minimum attendance must be between 1% and 100%.", true);
      return;
    }
    state.threshold = threshold;
    saveState();
    render();
  });

  byId("document-input").addEventListener("change", async (event) => {
    const file = event.target.files && event.target.files[0];
    event.target.value = "";
    if (!file) return;
    const extension = file.name.toLowerCase().split(".").pop();
    if (extension !== "pdf" && extension !== "docx") {
      showImportStatus("Choose a PDF or DOCX file.", true);
      return;
    }
    if (file.size === 0) {
      showImportStatus("That file is empty. Choose another document.", true);
      return;
    }

    showImportStatus(`Reading ${file.name} locally…`, false);
    try {
      const text = extension === "pdf" ? await getPdfText(file) : await getDocxText(file);
      pendingImport = parseAttendanceText(text);
      if (pendingImport.length === 0) {
        showImportStatus("No subject rows found. Add subjects manually, or use lines like “Math 24/30” or “Math 80%”.", true);
        return;
      }
      byId("import-rows").replaceChildren();
      pendingImport.forEach(addImportRow);
      byId("import-hint").textContent = pendingImport.some((subject) => subject.estimated)
        ? "Review the extracted values. Rows imported from a percentage alone use an estimated total of 100 classes."
        : "We found these details in your document. Check the names and class counts before adding them.";
      importError.textContent = "";
      importDialog.showModal();
      showImportStatus(`${pendingImport.length} subject${pendingImport.length === 1 ? "" : "s"} found in ${file.name}.`, false);
    } catch (error) {
      showImportStatus(error instanceof Error ? error.message : "Could not read this document.", true);
    }
  });

  byId("add-import-row").addEventListener("click", () => {
    addImportRow({ name: "", attended: 0, missed: 0 });
  });

  importForm.addEventListener("submit", (event) => {
    event.preventDefault();
    importError.textContent = "";
    const rows = Array.from(byId("import-rows").querySelectorAll(".import-row"));
    const imported = [];
    const names = new Set(state.subjects.map((subject) => subject.name.toLowerCase()));
    for (const row of rows) {
      const inputs = Array.from(row.querySelectorAll(".import-value"));
      const name = inputs[0].value.trim();
      const attended = Number(inputs[1].value);
      const missed = Number(inputs[2].value);
      const error = validateName(name, null);
      if (error || names.has(name.toLowerCase())) {
        importError.textContent = error || `${name} is already in your subject list.`;
        return;
      }
      if (!Number.isSafeInteger(attended) || !Number.isSafeInteger(missed) ||
          attended < 0 || missed < 0 || attended > MAX_CLASS_COUNT || missed > MAX_CLASS_COUNT) {
        importError.textContent = "Class counts must be whole numbers from 0 to 100000.";
        return;
      }
      names.add(name.toLowerCase());
      imported.push({ id: createId(), name, attended, missed });
    }
    if (imported.length === 0) {
      importError.textContent = "Add at least one subject before saving.";
      return;
    }
    state.subjects.push(...imported);
    saveState();
    importDialog.close();
    render();
    showImportStatus(`${imported.length} subject${imported.length === 1 ? "" : "s"} added.`, false);
  });

  document.querySelectorAll("[data-close-dialog]").forEach((button) => {
    button.addEventListener("click", () => subjectDialog.close());
  });
  document.querySelectorAll("[data-close-import]").forEach((button) => {
    button.addEventListener("click", () => importDialog.close());
  });

  loadState();
  render();
})();
