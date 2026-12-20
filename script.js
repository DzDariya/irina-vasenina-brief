/* ==========================================================================
   Irina_Vasenina_Brief — логика интерактивной анкеты
   Содержание хранится в survey-data.js, стили — в styles.css.
   Черновик сохраняется в localStorage текущего браузера; отправка в прототипе
   работает через явно обозначенный локальный тестовый адаптер.
   ========================================================================== */

(function () {
  "use strict";

  var DATA = window.SURVEY_DATA;
  var SECTIONS = DATA.sections;

  var PREFILL_NOTE = "Предварительно заполнено на основе нашего общения. При необходимости уточните.";

  var STORAGE_KEY = "irina-vasenina-brief:draft:v1";
  var DRAFT_SCHEMA = "irina-brief-draft";
  var DRAFT_SCHEMA_VERSION = 1;
  var MAX_IMPORT_BYTES = 2 * 1024 * 1024;
  var MAX_ANSWER_LENGTH = 20000;

  var STATUS_LABELS = {
    empty: "не начат",
    started: "начат",
    clarify: "требует уточнения",
    complete: "заполнен"
  };

  var OBJECT_ICONS = {
    apartments: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="5" y="4" width="14" height="17"/><path d="M9 8h2M13 8h2M9 12h2M13 12h2M9 16h2M13 16h2"/></svg>',
    houses: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="m4 11 8-7 8 7"/><path d="M6 10v10h12V10"/><path d="M10 20v-5h4v5"/></svg>',
    commercial: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M4 9h16l-1.5-5h-13L4 9Z"/><path d="M5 9v11h14V9"/><path d="M9 20v-6h6v6"/></svg>',
    public: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="m4 9 8-5 8 5"/><path d="M5 9v9M9.5 9v9M14.5 9v9M19 9v9"/><path d="M3 21h18"/></svg>',
    exteriors: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="m3 18 6-8 4 5 3-3 5 6"/><circle cx="17" cy="6" r="2"/></svg>'
  };

  var state = {
    answers: {},
    prefillInitial: {},
    prefillEdited: {},
    current: 0,
    reviewOpen: false,
    successOpen: false,
    seq: 0,
    submission: { id: null, createdAt: null, sentAt: null, receivedAt: null, duplicate: false }
  };

  var questionsById = {};

  /* ------------------------------------------------------------------------
     Утилиты
     ------------------------------------------------------------------------ */

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function uid() {
    state.seq += 1;
    return "i" + state.seq;
  }

  function h(tag, attrs) {
    var node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (key) {
        var value = attrs[key];
        if (value == null || value === false) return;
        if (key === "class") node.className = value;
        else if (key === "text") node.textContent = value;
        else if (key === "html") node.innerHTML = value;
        else if (key.slice(0, 2) === "on") node.addEventListener(key.slice(2), value);
        else if (key === "dataset") Object.keys(value).forEach(function (k) { node.dataset[k] = value[k]; });
        else if (value === true) node.setAttribute(key, "");
        else node.setAttribute(key, value);
      });
    }
    for (var i = 2; i < arguments.length; i += 1) append(node, arguments[i]);
    return node;
  }

  function append(node, child) {
    if (child == null) return;
    if (Array.isArray(child)) child.forEach(function (c) { append(node, c); });
    else if (typeof child === "string") node.appendChild(document.createTextNode(child));
    else node.appendChild(child);
  }

  function isEmptyValue(value) {
    if (Array.isArray(value)) return value.length === 0;
    if (value && typeof value === "object") return Object.keys(value).length === 0;
    return value == null || String(value).trim() === "";
  }

  function truncate(text, max) {
    var value = String(text || "").trim();
    if (!value) return "";
    return value.length > max ? value.slice(0, max - 1) + "…" : value;
  }

  function isValidUrl(value) {
    try {
      var url = new URL(value);
      return url.protocol === "http:" || url.protocol === "https:";
    } catch (error) {
      return false;
    }
  }

  function isValidEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  }

  /* ------------------------------------------------------------------------
     Состояние ответов
     ------------------------------------------------------------------------ */

  function registerQuestions() {
    SECTIONS.forEach(function (section) {
      section.questions.forEach(function (question) {
        questionsById[question.id] = question;
      });
    });
  }

  function initAnswers() {
    SECTIONS.forEach(function (section) {
      section.questions.forEach(function (question) {
        if (question.prefill !== undefined) {
          state.answers[question.id] = clone(question.prefill);
          state.prefillInitial[question.id] = clone(question.prefill);
        } else if (question.type === "repeat" && question.defaultItems) {
          state.answers[question.id] = clone(question.defaultItems).map(function (item) {
            item._id = uid();
            item._collapsed = true;
            return item;
          });
          state.prefillInitial[question.id] = true;
        }
      });
    });
  }

  function answerOf(question) {
    return state.answers[question.id];
  }

  function isAnswered(question) {
    var value = state.answers[question.id];
    if (question.type === "repeat") {
      return Array.isArray(value) && value.some(function (item) {
        return Object.keys(item).some(function (key) {
          return key.charAt(0) !== "_" && !isEmptyValue(item[key]);
        });
      });
    }
    if (Array.isArray(value)) return value.length > 0;
    return !isEmptyValue(value);
  }

  function hasClarifyAnswer(question) {
    var value = state.answers[question.id];
    var options = question.options || [];
    var clarifyValues = options.filter(function (option) { return option.clarify; }).map(function (option) { return option.value; });
    if (!clarifyValues.length) return false;
    if (Array.isArray(value)) return value.some(function (v) { return clarifyValues.indexOf(v) >= 0; });
    return clarifyValues.indexOf(value) >= 0;
  }

  function isVisible(question) {
    if (!question.showIf) return true;
    var condition = question.showIf;
    var value = state.answers[condition.q];
    if (condition.in) {
      if (Array.isArray(value)) return value.some(function (v) { return condition.in.indexOf(v) >= 0; });
      return condition.in.indexOf(value) >= 0;
    }
    return !isEmptyValue(value);
  }

  function sectionStats(section) {
    var visible = section.questions.filter(isVisible);
    var required = visible.filter(function (q) { return q.required; });
    var requiredDone = required.filter(function (q) { return isAnswered(q); });
    var answered = visible.filter(function (q) { return isAnswered(q); });
    var status = "empty";

    if (answered.length) {
      if (requiredDone.length < required.length) status = "started";
      else if (visible.some(function (q) { return !!errorText(q) || !!repeatError(q); })) status = "started";
      else if (visible.some(hasClarifyAnswer)) status = "clarify";
      else status = "complete";
    }

    return {
      status: status,
      required: required.length,
      requiredDone: requiredDone.length,
      answered: answered.length,
      total: visible.length
    };
  }

  function progressStats() {
    var total = 0;
    var done = 0;
    SECTIONS.forEach(function (section) {
      section.questions.filter(isVisible).forEach(function (question) {
        if (!question.required) return;
        total += 1;
        if (isAnswered(question)) done += 1;
      });
    });
    return { total: total, done: done, percent: total ? Math.round((done / total) * 100) : 0 };
  }

  /* ------------------------------------------------------------------------
     Навигация
     ------------------------------------------------------------------------ */

  var navList = document.getElementById("nav-list");
  var sectionTitle = document.getElementById("section-title");
  var sectionLead = document.getElementById("section-lead");
  var stepLabel = document.getElementById("step-label");
  var percentLabel = document.getElementById("percent-label");
  var progressValue = document.getElementById("progress-value");
  var progress = document.getElementById("progress");
  var sectionContent = document.getElementById("section-content");
  var reviewContent = document.getElementById("review-content");
  var workspaceBody = document.getElementById("workspace-body");
  var nextBtn = document.getElementById("next-btn");
  var backBtn = document.getElementById("back-btn");
  var draftBtn = document.getElementById("draft-btn");
  var draftStatusBtn = document.getElementById("draft-status");
  var draftStatusText = document.getElementById("draft-status-text");
  var helpBtn = document.getElementById("help-btn");
  var toast = document.getElementById("toast");
  var mobileStep = document.getElementById("mobile-step");
  var mobileSection = document.getElementById("mobile-section");
  var mobileSectionNote = document.getElementById("mobile-section-note");
  var mobileProgress = document.getElementById("mobile-progress");

  var modal = document.getElementById("modal");
  var modalBackdrop = document.getElementById("modal-backdrop");
  var modalTitle = document.getElementById("modal-title");
  var modalBody = document.getElementById("modal-body");
  var modalActions = document.getElementById("modal-actions");
  var modalClose = document.getElementById("modal-close");

  function renderNav() {
    navList.innerHTML = "";
    SECTIONS.forEach(function (section, index) {
      var button = h("button", { type: "button", class: "nav-item", dataset: { section: String(index) } },
        h("span", { class: "nav-num", text: section.num }),
        h("span", { class: "nav-label", text: section.label }),
        h("span", { class: "nav-marker", "aria-hidden": "true" })
      );
      button.addEventListener("click", function () { goTo(index); });
      navList.appendChild(h("li", null, button));
    });
  }

  function updateNav() {
    var buttons = navList.querySelectorAll(".nav-item");
    SECTIONS.forEach(function (section, index) {
      var button = buttons[index];
      var stats = sectionStats(section);
      var current = !state.reviewOpen && index === state.current;
      button.classList.remove("is-empty", "is-started", "is-clarify", "is-complete");
      button.classList.add("is-" + stats.status);
      button.classList.toggle("is-current", current);
      if (current) button.setAttribute("aria-current", "step");
      else button.removeAttribute("aria-current");
      button.setAttribute("aria-label", section.num + " " + section.label + " — " + STATUS_LABELS[stats.status]);
    });
  }

  function completedSections() {
    return SECTIONS.filter(function (section) {
      return sectionStats(section).status === "complete";
    }).length;
  }

  function updateProgress() {
    var stats = progressStats();
    progressValue.style.width = stats.percent + "%";
    percentLabel.textContent = stats.percent + "%";
    progress.setAttribute("aria-valuenow", String(stats.percent));
    progress.setAttribute("aria-valuetext", "Заполнено обязательных ответов: " + stats.percent + " процентов");
    mobileProgress.style.width = stats.percent + "%";

    var done = completedSections();
    if (state.reviewOpen) {
      stepLabel.textContent = "Проверка ответов · завершено разделов: " + done;
      mobileStep.textContent = "Итог";
      mobileSection.textContent = "Проверка ответов";
      mobileSectionNote.textContent = "завершено разделов: " + done;
    } else {
      var section = SECTIONS[state.current];
      stepLabel.textContent = "Шаг " + (state.current + 1) + " из " + SECTIONS.length + " · завершено разделов: " + done;
      mobileStep.textContent = section.num + " / 06";
      mobileSection.textContent = section.label;
      mobileSectionNote.textContent = "раздел анкеты · завершено: " + done;
    }
    backBtn.hidden = !state.reviewOpen && state.current === 0;
    nextBtn.hidden = state.reviewOpen;
  }

  function updateAll() {
    updateNav();
    updateProgress();
  }

  function scrollWorkspaceTop() {
    workspaceBody.scrollTop = 0;
    if (window.scrollY > 120) window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function goTo(index) {
    state.reviewOpen = false;
    state.successOpen = false;
    state.current = Math.max(0, Math.min(index, SECTIONS.length - 1));
    renderSection();
    updateAll();
    scrollWorkspaceTop();
    if (!bootPending) saveDraft("navigation");
  }

  function openReview() {
    state.reviewOpen = true;
    state.successOpen = false;
    renderReview();
    updateAll();
    scrollWorkspaceTop();
    if (!bootPending) saveDraft("review");
  }

  /* ------------------------------------------------------------------------
     Отрисовка раздела
     ------------------------------------------------------------------------ */

  function renderSection() {
    var section = SECTIONS[state.current];
    sectionTitle.textContent = section.heading;
    sectionLead.textContent = section.lead;
    reviewContent.hidden = true;
    reviewContent.innerHTML = "";
    sectionContent.hidden = false;
    sectionContent.innerHTML = "";

    var form = h("form", { class: "survey-form", id: "survey-form", novalidate: true });
    form.addEventListener("submit", function (event) { event.preventDefault(); });

    section.questions.forEach(function (question) {
      form.appendChild(renderQuestion(question));
    });

    sectionContent.appendChild(form);
  }

  function renderQuestion(question) {
    var wrapper = h("div", { class: "question", dataset: { qid: question.id } });
    if (question.type === "repeat") wrapper.classList.add("question-repeat");

    var head = h("div", { class: "question-head" });
    var isGroup = ["radio", "checkbox", "cards", "colors", "repeat"].indexOf(question.type) >= 0;
    var label = h(isGroup ? "span" : "label", {
      class: "field-label",
      id: "lbl-" + question.id,
      for: isGroup ? null : "q-" + question.id
    }, question.text);
    if (question.required) label.appendChild(h("span", { class: "req", "aria-hidden": "true" }, " *"));
    head.appendChild(label);

    if (question.prefill !== undefined || question.defaultItems) {
      if (!state.prefillEdited[question.id]) {
        head.appendChild(h("span", { class: "prefill-badge", dataset: { prefillBadge: question.id }, text: "Предварительно" }));
      }
    }
    wrapper.appendChild(head);

    if (question.hint) wrapper.appendChild(h("p", { class: "field-hint", text: question.hint }));
    if (question.note) wrapper.appendChild(h("p", { class: "field-note", text: question.note }));

    wrapper.appendChild(renderQuestionControl(question));

    var prefillNote = h("p", { class: "prefill-note", text: PREFILL_NOTE });
    prefillNote.hidden = !(question.prefill !== undefined || question.defaultItems) || !!state.prefillEdited[question.id];
    prefillNote.dataset.prefillNote = question.id;
    wrapper.appendChild(prefillNote);

    wrapper.appendChild(h("p", { class: "field-error", id: "err-" + question.id, role: "alert", hidden: true }));

    if (!isVisible(question)) wrapper.hidden = true;
    return wrapper;
  }

  function renderQuestionControl(question) {
    if (question.type === "repeat") return renderRepeat(question);

    var id = "q-" + question.id;
    var value = answerOf(question);
    var onChange = function (newValue) {
      state.answers[question.id] = newValue;
      state.prefillEdited[question.id] = true;
      hidePrefillNote(question.id);
      clearError(question.id);
      refreshVisibility();
      markChanged();
      updateAll();
    };

    if (question.type === "radio" || question.type === "checkbox" || question.type === "cards" || question.type === "colors") {
      return renderChoiceGroup(question, id, onChange);
    }

    return renderSimpleControl(question, value, onChange, id);
  }

  function renderSimpleControl(field, value, onChange, id) {
    var control;
    if (field.type === "textarea") {
      control = h("textarea", { class: "control", id: id, rows: 4 });
      control.value = value || "";
      control.addEventListener("input", function () { onChange(control.value); });
    } else if (field.type === "select") {
      control = h("select", { class: "control", id: id });
      control.appendChild(h("option", { value: "" }, field.placeholder || "Выберите вариант"));
      (field.options || []).forEach(function (option) {
        control.appendChild(h("option", { value: option.value }, option.label));
      });
      control.value = value || "";
      control.addEventListener("change", function () { onChange(control.value); });
    } else {
      control = h("input", {
        class: "control",
        id: id,
        type: field.type === "url" ? "url" : field.type === "email" ? "email" : field.type === "number" ? "number" : "text",
        placeholder: field.placeholder || ""
      });
      control.value = value == null ? "" : value;
      control.addEventListener("input", function () { onChange(control.value); });
    }
    return control;
  }

  function renderChoiceGroup(question, id, onChange) {
    var multiple = question.type === "checkbox" || question.type === "cards" || question.type === "colors";
    var style = question.type;
    var value = answerOf(question);
    var selected = multiple ? (Array.isArray(value) ? value.slice() : []) : value;

    var block = h("div", { class: "choice-block" });
    var group = h("div", {
      class: style === "cards" ? "object-grid" : style === "colors" ? "color-options" : "option-list",
      role: style === "radio" ? "radiogroup" : "group",
      "aria-labelledby": "lbl-" + question.id
    });
    var extras = style === "colors" ? h("div", { class: "option-list color-extras" }) : null;
    var seenGroups = {};

    var otherField = null;

    question.options.forEach(function (option) {
      var isColor = style === "colors" && !!option.hex;
      var card = style === "cards" || isColor;
      var labelClass = style === "cards" ? "object-card" : isColor ? "color-option" : "option";
      var label = h("label", { class: labelClass });

      var input = h("input", {
        type: multiple ? "checkbox" : "radio",
        name: "grp-" + question.id,
        value: option.value
      });
      input.checked = multiple ? selected.indexOf(option.value) >= 0 : selected === option.value;

      if (style === "cards") {
        label.appendChild(input);
        label.appendChild(h("span", { class: "object-box", "aria-hidden": "true" }));
        var icon = OBJECT_ICONS[option.value];
        if (icon && question.id === "ABOUT_09") label.appendChild(h("span", { class: "object-icon", "aria-hidden": "true", html: icon }));
        label.appendChild(h("span", { class: "object-label", text: option.label }));
        label.classList.toggle("is-checked", input.checked);
      } else if (isColor) {
        if (option.group && !seenGroups[option.group]) {
          seenGroups[option.group] = true;
          var groupMeta = (question.groups || []).filter(function (g) { return g.id === option.group; })[0];
          group.appendChild(h("p", { class: "color-group-title", text: groupMeta ? groupMeta.label : option.group }));
        }
        label.appendChild(input);
        label.appendChild(h("span", { class: "color-swatch", "aria-hidden": "true", style: "background:" + option.hex }));
        label.appendChild(h("span", { class: "color-text" },
          h("span", { class: "color-label", text: option.label }),
          h("span", { class: "color-hex", text: option.hex })
        ));
        label.classList.toggle("is-checked", input.checked);
      } else {
        label.appendChild(input);
        label.appendChild(h("span", { class: "option-label", text: option.label }));
      }

      input.addEventListener("change", function () {
        if (multiple) {
          var boxes = Array.prototype.slice.call(block.querySelectorAll("input[type=checkbox]"));
          if (input.checked && isExclusive(question, option.value)) {
            boxes.forEach(function (box) { if (box !== input) box.checked = false; });
          } else if (input.checked) {
            boxes.forEach(function (box) {
              if (box !== input && isExclusive(question, box.value)) box.checked = false;
            });
          }
          selected = boxes.filter(function (box) { return box.checked; }).map(function (box) { return box.value; });
          onChange(selected);
        } else {
          onChange(option.value);
        }
        boxesSync();
      });

      label.__input = input;
      if (style === "colors" && !isColor) extras.appendChild(label);
      else group.appendChild(label);
    });

    function boxesSync() {
      Array.prototype.forEach.call(block.querySelectorAll("label"), function (label) {
        var input = label.__input;
        if (!input) return;
        if (label.classList.contains("object-card")) label.classList.toggle("is-checked", input.checked);
        if (label.classList.contains("color-option")) label.classList.toggle("is-checked", input.checked);
      });
      syncOther();
    }

    if (question.options.some(function (option) { return option.other; })) {
      var otherOption = question.options.filter(function (option) { return option.other; })[0];
      var otherKey = question.id + "__other";
      otherField = h("div", { class: "other-field" },
        h("label", { class: "visually-hidden", for: "other-" + question.id }, "Уточните вариант «Другое»"),
        h("input", { class: "control", id: "other-" + question.id, type: "text", placeholder: "Уточните, пожалуйста" })
      );
      otherField.querySelector("input").value = state.answers[otherKey] || "";
      otherField.querySelector("input").addEventListener("input", function (event) {
        state.answers[otherKey] = event.target.value;
        markChanged();
        updateAll();
      });
      block.appendChild(otherField);
    }

    function syncOther() {
      if (!otherField) return;
      var isOtherOptionSelected = multiple ? selected.indexOf(otherOption.value) >= 0 : selected === otherOption.value;
      otherField.hidden = !isOtherOptionSelected;
    }
    syncOther();

    block.appendChild(group);
    if (extras) block.appendChild(extras);
    return block;
  }

  function isExclusive(question, value) {
    var option = (question.options || []).filter(function (o) { return o.value === value; })[0];
    return !!(option && option.exclusive);
  }

  function isOtherSelected(question) {
    var value = state.answers[question.id];
    return Array.isArray(value) ? value.indexOf("other") >= 0 : value === "other";
  }

  /* ------------------------------------------------------------------------
     Повторяемые группы
     ------------------------------------------------------------------------ */

  function renderRepeat(question) {
    var items = state.answers[question.id] || [];
    var block = h("div", { class: "repeat-block", dataset: { repeat: question.id } });
    var list = h("div", { class: "repeat-list" });

    items.forEach(function (item, index) {
      list.appendChild(renderRepeatItem(question, item, index));
    });

    block.appendChild(list);
    block.appendChild(h("button", {
      type: "button",
      class: "btn btn-ghost repeat-add",
      onclick: function () { addRepeatItem(question); }
    }, question.addLabel || "Добавить"));

    return block;
  }

  function renderRepeatItem(question, item, index) {
    var collapsed = !!item._collapsed;
    var card = h("div", { class: "repeat-item" + (question.variant === "project" ? " repeat-item--project" : "") });
    if (collapsed) card.classList.add("is-collapsed");
    card.dataset.itemId = item._id;

    var titleValue = question.itemTitleField ? item[question.itemTitleField] : "";
    var titleText = (question.itemLabel || "Запись") + " " + (index + 1) + (titleValue ? " · " + truncate(titleValue, 48) : "");

    var toggle = h("button", {
      type: "button",
      class: "repeat-toggle",
      "aria-expanded": String(!collapsed),
      onclick: function () {
        item._collapsed = !item._collapsed;
        card.classList.toggle("is-collapsed", item._collapsed);
        toggle.setAttribute("aria-expanded", String(!item._collapsed));
      }
    }, h("span", { class: "repeat-title", text: titleText }));

    var head = h("div", { class: "repeat-head" },
      h("span", { class: "repeat-index", text: String(index + 1).padStart(2, "0") }),
      toggle,
      h("button", {
        type: "button",
        class: "repeat-remove",
        "aria-label": "Удалить запись №" + (index + 1),
        onclick: function () { removeRepeatItem(question, item); }
      }, "Удалить")
    );
    card.appendChild(head);

    var body = h("div", { class: "repeat-body" });
    question.fields.forEach(function (field) {
      body.appendChild(renderRepeatField(question, field, item));
    });
    card.appendChild(body);

    refreshRepeatConditions(card, question, item);
    return card;
  }

  function renderRepeatField(question, field, item) {
    var id = "rf-" + question.id + "-" + item._id + "-" + field.key;
    var wrap = h("div", { class: "repeat-field", dataset: { key: field.key } });
    var isGroup = ["radio", "checkbox"].indexOf(field.type) >= 0;
    wrap.appendChild(h(isGroup ? "span" : "label", { class: "field-label", id: "lbl-" + id, for: isGroup ? null : id }, field.label));
    if (field.hint) wrap.appendChild(h("p", { class: "field-hint", text: field.hint }));

    if (field.type === "checkbox-one") {
      var consent = h("input", { type: "checkbox", id: id });
      consent.checked = !!item[field.key];
      consent.addEventListener("change", function () {
        item[field.key] = consent.checked;
        markChanged();
        updateAll();
      });
      wrap.appendChild(h("label", { class: "check-demo", for: id }, consent, h("span", { text: "Да, разрешаю" })));
    } else if (field.type === "checkbox" || field.type === "radio") {
      var group = h("div", { class: "option-list", role: field.type === "radio" ? "radiogroup" : "group", "aria-labelledby": "lbl-" + id });
      (field.options || []).forEach(function (option) {
        var label = h("label", { class: "option" });
        var input = h("input", { type: field.type, name: id, value: option.value });
        if (field.type === "radio") input.checked = item[field.key] === option.value;
        else input.checked = Array.isArray(item[field.key]) && item[field.key].indexOf(option.value) >= 0;
        input.addEventListener("change", function () {
          if (field.type === "radio") {
            item[field.key] = option.value;
          } else {
            var arr = Array.isArray(item[field.key]) ? item[field.key].slice() : [];
            if (input.checked) arr.push(option.value);
            else arr = arr.filter(function (v) { return v !== option.value; });
            item[field.key] = arr;
          }
          markChanged();
          updateAll();
        });
        label.appendChild(input);
        label.appendChild(h("span", { class: "option-label", text: option.label }));
        group.appendChild(label);
      });
      wrap.appendChild(group);
    } else {
      var control = renderSimpleControl(field, item[field.key], function (value) {
        item[field.key] = value;
        refreshRepeatConditions(wrap.closest(".repeat-item"), question, item);
        markChanged();
        updateAll();
      }, id);
      wrap.appendChild(control);
    }

    if (field.showIfField) wrap.dataset.condition = JSON.stringify(field.showIfField);
    return wrap;
  }

  function refreshRepeatConditions(card, question, item) {
    if (!card) return;
    question.fields.forEach(function (field) {
      if (!field.showIfField) return;
      var wrap = card.querySelector('.repeat-field[data-key="' + field.key + '"]');
      if (!wrap) return;
      wrap.hidden = item[field.showIfField.key] !== field.showIfField.equals;
    });
  }

  function addRepeatItem(question) {
    var items = state.answers[question.id] || (state.answers[question.id] = []);
    var item = { _id: uid(), _collapsed: false };
    question.fields.forEach(function (field) {
      if (field.type === "checkbox") item[field.key] = [];
      else if (field.type === "checkbox-one") item[field.key] = false;
      else item[field.key] = "";
    });
    items.push(item);
    markChanged();
    rerenderRepeat(question);
  }

  function removeRepeatItem(question, item) {
    var hasData = Object.keys(item).some(function (key) {
      return key.charAt(0) !== "_" && !isEmptyValue(item[key]);
    });
    if (hasData && !window.confirm("Удалить запись со всеми введёнными данными?")) return;
    var items = state.answers[question.id] || [];
    var index = items.indexOf(item);
    if (index >= 0) items.splice(index, 1);
    markChanged();
    rerenderRepeat(question);
    updateAll();
  }

  function rerenderRepeat(question) {
    var block = sectionContent.querySelector('[data-repeat="' + question.id + '"]');
    if (!block) return;
    var fresh = renderRepeat(question);
    block.parentNode.replaceChild(fresh, block);
  }

  /* ------------------------------------------------------------------------
     Условная видимость и пометки
     ------------------------------------------------------------------------ */

  function refreshVisibility() {
    Array.prototype.forEach.call(sectionContent.querySelectorAll("[data-qid]"), function (wrapper) {
      var question = questionsById[wrapper.dataset.qid];
      if (question) wrapper.hidden = !isVisible(question);
    });
  }

  function hidePrefillNote(questionId) {
    var note = sectionContent.querySelector('[data-prefill-note="' + questionId + '"]');
    if (note) note.hidden = true;
    var badge = sectionContent.querySelector('[data-prefill-badge="' + questionId + '"]');
    if (badge) badge.hidden = true;
  }

  /* ------------------------------------------------------------------------
     Валидация
     ------------------------------------------------------------------------ */

  function errorText(question) {
    var value = state.answers[question.id];
    var otherValue = state.answers[question.id + "__other"];

    if (question.required && !isAnswered(question)) return "Ответьте на этот вопрос.";

    if (!isEmptyValue(value)) {
      if (question.validate === "url" && !isValidUrl(String(value))) {
        return "Проверьте ссылку: нужен адрес вида https://…";
      }
      if (question.validate === "email" && !isValidEmail(String(value))) {
        return "Проверьте адрес электронной почты.";
      }
      if (question.validate === "number" && (isNaN(Number(value)) || Number(value) < 0)) {
        return "Введите неотрицательное число.";
      }
    }

    var options = question.options || [];
    var otherSelected = isOtherSelected(question);
    var hasOtherOption = options.some(function (o) { return o.other; });
    if (hasOtherOption && otherSelected && isEmptyValue(otherValue)) {
      return "Уточните вариант «Другое».";
    }

    return null;
  }

  function repeatError(question) {
    if (question.type !== "repeat" || !isVisible(question)) return null;
    var items = state.answers[question.id] || [];
    for (var i = 0; i < items.length; i += 1) {
      var item = items[i];
      var hasData = Object.keys(item).some(function (key) {
        return key.charAt(0) !== "_" && !isEmptyValue(item[key]);
      });
      if (!hasData) continue;
      var missing = question.fields.filter(function (field) {
        return field.required && isEmptyValue(item[field.key]);
      })[0];
      if (missing) return "Карточка " + (i + 1) + ": заполните поле «" + missing.label + "».";
    }
    return null;
  }

  function showError(questionId, message) {
    var wrapper = sectionContent.querySelector('[data-qid="' + questionId + '"]');
    if (!wrapper) return;
    wrapper.classList.add("has-error");
    var error = wrapper.querySelector(".field-error");
    if (error) {
      error.textContent = message;
      error.hidden = false;
    }
  }

  function clearError(questionId) {
    var wrapper = sectionContent.querySelector('[data-qid="' + questionId + '"]');
    if (!wrapper) return;
    wrapper.classList.remove("has-error");
    var error = wrapper.querySelector(".field-error");
    if (error) {
      error.textContent = "";
      error.hidden = true;
    }
  }

  function validateSection(section) {
    var firstInvalid = null;
    section.questions.filter(isVisible).forEach(function (question) {
      clearError(question.id);
      var message = errorText(question) || repeatError(question);
      if (message) {
        showError(question.id, message);
        if (!firstInvalid) firstInvalid = question;
      }
    });
    if (firstInvalid) {
      var wrapper = sectionContent.querySelector('[data-qid="' + firstInvalid.id + '"]');
      var focusable = wrapper && wrapper.querySelector("input, select, textarea, button");
      if (focusable) {
        wrapper.scrollIntoView({ block: "center", behavior: "smooth" });
        focusable.focus({ preventScroll: true });
      }
      return false;
    }
    return true;
  }

  /* ------------------------------------------------------------------------
     Итоговый экран
     ------------------------------------------------------------------------ */

  function optionLabel(question, value) {
    var option = (question.options || []).filter(function (o) { return o.value === value; })[0];
    return option ? option.label : value;
  }

  function formatAnswer(question) {
    var value = state.answers[question.id];
    var other = state.answers[question.id + "__other"];

    if (question.type === "repeat") {
      var items = Array.isArray(value) ? value.filter(function (item) {
        return Object.keys(item).some(function (key) { return key.charAt(0) !== "_" && !isEmptyValue(item[key]); });
      }) : [];
      if (!items.length) return "";
      return items.map(function (item, index) {
        var title = question.itemTitleField ? item[question.itemTitleField] : "";
        return (index + 1) + ". " + (title || question.itemLabel || "Запись");
      }).join("; ");
    }

    if (Array.isArray(value)) {
      var labels = value.map(function (v) { return optionLabel(question, v); });
      if (isOtherSelected(question) && other) labels = labels.concat("Другое: " + other);
      return labels.join(", ");
    }

    if (question.options) {
      var label = optionLabel(question, value);
      return isOtherSelected(question) && other ? label + ": " + other : label;
    }

    return value == null ? "" : String(value);
  }

  function fieldDisplay(field, value) {
    if (value == null || value === "") return "";
    if (field.type === "checkbox") {
      var items = Array.isArray(value) ? value : [value];
      return items.map(function (item) { return optionText(field.options, item); }).join(", ");
    }
    if (field.type === "checkbox-one") return value ? "Да" : "Нет";
    if (field.type === "radio" || field.type === "select") return optionText(field.options, value);
    return String(value);
  }

  function cardBlock(question, title) {
    var items = exportRepeatItems(question);
    if (!items.length) return null;
    var box = h("section", { class: "review-box" }, h("h3", { class: "review-box-title", text: title }));
    items.forEach(function (item, index) {
      var rows = h("dl", { class: "review-answers" });
      question.fields.forEach(function (field) {
        if (field.showIfField && item[field.showIfField.key] !== field.showIfField.equals) return;
        var value = item[field.key];
        if (isEmptyValue(value)) return;
        rows.appendChild(h("dt", { text: field.label }));
        rows.appendChild(h("dd", { text: fieldDisplay(field, value) }));
      });
      var cardTitle = question.itemTitleField && item[question.itemTitleField]
        ? item[question.itemTitleField]
        : (question.itemLabel || "Запись") + " " + (index + 1);
      box.appendChild(h("div", { class: "review-project" },
        h("p", { class: "review-project-title", text: (index + 1) + ". " + cardTitle }),
        rows
      ));
    });
    return box;
  }

  function renderReview() {
    sectionTitle.textContent = "Проверьте ваши ответы";
    sectionLead.textContent = "Можно вернуться в любой раздел и отредактировать ответы, скачать их или отправить анкету. Отправка в прототипе работает в тестовом режиме.";
    sectionContent.hidden = true;
    sectionContent.innerHTML = "";
    reviewContent.hidden = false;
    reviewContent.innerHTML = "";

    var missing = missingRequired();

    var discussion = [];
    SECTIONS.forEach(function (section) {
      section.questions.filter(isVisible).forEach(function (question) {
        if (hasClarifyAnswer(question) || isOtherSelected(question)) {
          var answerText = formatAnswer(question);
          var otherText = state.answers[question.id + "__other"];
          if (otherText && answerText.indexOf(otherText) < 0) answerText += " · уточнение: " + otherText;
          discussion.push({ section: section, question: question, answer: answerText });
        }
      });
    });

    var stats = progressStats();

    reviewContent.appendChild(h("div", { class: "review-summary" },
      h("p", { class: "review-percent", text: stats.percent + "%" }),
      h("p", { class: "review-percent-label", text: "обязательных ответов заполнено (" + stats.done + " из " + stats.total + ")" })
    ));

    var missingBox = h("section", { class: "review-box review-box--missing" },
      h("h3", { class: "review-box-title", text: "Требуют ответа" })
    );
    if (missing.length) {
      var list = h("ul", { class: "review-list" });
      missing.forEach(function (entry) {
        list.appendChild(h("li", null,
          h("span", { text: entry.section.num + " · " + entry.question.text }),
          h("button", {
            type: "button",
            class: "review-link",
            onclick: function () { goTo(SECTIONS.indexOf(entry.section)); }
          }, "Перейти")
        ));
      });
      missingBox.appendChild(list);
    } else {
      missingBox.appendChild(h("p", { class: "review-empty", text: "Все обязательные вопросы заполнены." }));
    }
    reviewContent.appendChild(missingBox);

    if (discussion.length) {
      var discussBox = h("section", { class: "review-box" }, h("h3", { class: "review-box-title", text: "Требуют обсуждения" }));
      var discussList = h("ul", { class: "review-list" });
      discussion.forEach(function (entry) {
        discussList.appendChild(h("li", null, h("span", { text: entry.section.num + " · " + entry.question.text + " — " + entry.answer })));
      });
      discussBox.appendChild(discussList);
      reviewContent.appendChild(discussBox);
    }

    SECTIONS.forEach(function (section, index) {
      var stats = sectionStats(section);
      var block = h("section", { class: "review-section" },
        h("header", { class: "review-section-head" },
          h("h3", { class: "review-section-title" }, section.num + ". " + section.label),
          h("span", { class: "review-status is-" + stats.status, text: STATUS_LABELS[stats.status] }),
          h("button", {
            type: "button",
            class: "review-link",
            onclick: function () { goTo(index); }
          }, "Редактировать")
        )
      );

      var answers = h("dl", { class: "review-answers" });
      section.questions.filter(isVisible).forEach(function (question) {
        var formatted = formatAnswer(question);
        if (!formatted && !question.required) return;
        answers.appendChild(h("dt", { text: question.text }));
        answers.appendChild(h("dd", { class: formatted ? "" : "is-empty", text: formatted || "Не заполнено" }));
      });
      block.appendChild(answers);
      reviewContent.appendChild(block);
    });

    var links = collectLinks();
    if (links.length) {
      var linksBox = h("section", { class: "review-box" }, h("h3", { class: "review-box-title", text: "Предоставленные ссылки" }));
      var linksList = h("ul", { class: "review-list" });
      links.forEach(function (link) {
        linksList.appendChild(h("li", null, h("span", { text: link.label }), h("span", { class: "review-url", text: link.value })));
      });
      linksBox.appendChild(linksList);
      reviewContent.appendChild(linksBox);
    }

    [
      cardBlock(questionsById.SERVICE_04, "Карточки услуг"),
      cardBlock(questionsById.PORT_PROJECT, "Карточки проектов"),
      cardBlock(questionsById.CONTENT_03, "Папки с материалами")
    ].forEach(function (block) {
      if (block) reviewContent.appendChild(block);
    });

    var payload = buildPayload();
    var preview = h("pre", { class: "review-json", text: JSON.stringify(payload, null, 2) });
    reviewContent.appendChild(h("details", { class: "review-details" },
      h("summary", { text: "Данные для передачи разработчику (предварительный просмотр)" }),
      preview
    ));

    reviewContent.appendChild(reviewActionsSection());
  }

  function buildPayload() {
    return {
      survey: DATA.title,
      version: DATA.version,
      sections: SECTIONS.map(function (section) {
        return {
          id: section.id,
          label: section.label,
          status: sectionStats(section).status,
          answers: section.questions.filter(isVisible).map(function (question) {
            return {
              id: question.id,
              question: question.text,
              value: question.type === "repeat" ? exportRepeatItems(question)
                : (state.answers[question.id] === undefined ? null : state.answers[question.id]),
              display: formatAnswer(question),
              other: isOtherSelected(question) ? (state.answers[question.id + "__other"] || null) : null,
              needsDiscussion: hasClarifyAnswer(question) || isOtherSelected(question)
            };
          })
        };
      })
    };
  }

  function exportRepeatItems(question) {
    var items = state.answers[question.id] || [];
    return items.filter(function (item) {
      return Object.keys(item).some(function (key) { return key.charAt(0) !== "_" && !isEmptyValue(item[key]); });
    }).map(function (item) {
      var clean = {};
      question.fields.forEach(function (field) {
        if (field.showIfField && item[field.showIfField.key] !== field.showIfField.equals) return;
        clean[field.key] = item[field.key] === undefined ? null : item[field.key];
      });
      return clean;
    });
  }

  /* ------------------------------------------------------------------------
     Черновик: локальное хранение, восстановление, импорт и экспорт
     ------------------------------------------------------------------------ */

  var bootPending = true;
  var saveState = "idle";
  var lastSavedAt = null;
  var saveTimer = null;

  function pad2(value) {
    return (value < 10 ? "0" : "") + value;
  }

  function formatTime(date) {
    return pad2(date.getHours()) + ":" + pad2(date.getMinutes());
  }

  function formatDateTime(date) {
    return pad2(date.getDate()) + "." + pad2(date.getMonth() + 1) + "." + date.getFullYear() +
      ", " + formatTime(date);
  }

  function dateStamp() {
    var now = new Date();
    return now.getFullYear() + "-" + pad2(now.getMonth() + 1) + "-" + pad2(now.getDate());
  }

  var lastStorageError = null;

  function getStorage() {
    try {
      var storage = window.localStorage;
      var probe = "__ivb_storage_probe__";
      storage.setItem(probe, "1");
      storage.removeItem(probe);
      return storage;
    } catch (error) {
      lastStorageError = error;
      return null;
    }
  }

  function storageErrorText(error) {
    if (error && (error.name === "QuotaExceededError" || error.code === 22 || error.name === "NS_ERROR_DOM_QUOTA_REACHED")) {
      return "Хранилище браузера заполнено.";
    }
    return "Браузерное хранилище недоступно.";
  }

  function setDraftStatus(mode, detail) {
    saveState = mode;
    draftStatusBtn.classList.remove("is-saving", "is-saved", "is-error");
    if (mode === "saving") {
      draftStatusBtn.classList.add("is-saving");
      draftStatusText.textContent = "Сохранение…";
      draftStatusBtn.title = "Сохранение черновика…";
    } else if (mode === "saved") {
      draftStatusBtn.classList.add("is-saved");
      draftStatusText.textContent = "Черновик сохранён" + (lastSavedAt ? " · " + formatTime(lastSavedAt) : "");
      draftStatusBtn.title = detail || (lastSavedAt ? "Последнее сохранение: " + formatDateTime(lastSavedAt) : "Черновик сохранён");
    } else if (mode === "error") {
      draftStatusBtn.classList.add("is-error");
      draftStatusText.textContent = "Не удалось сохранить черновик";
      draftStatusBtn.title = detail || "Не удалось сохранить черновик";
    } else {
      draftStatusText.textContent = "Черновик не сохранён";
      draftStatusBtn.title = "Черновик не сохранён";
    }
  }

  function emptySubmission() {
    return { id: null, createdAt: null, sentAt: null, receivedAt: null, duplicate: false };
  }

  function normalizeSubmission(raw) {
    var base = emptySubmission();
    if (!raw || typeof raw !== "object") return base;
    ["id", "createdAt", "sentAt", "receivedAt"].forEach(function (key) {
      if (typeof raw[key] === "string" && raw[key]) base[key] = raw[key];
    });
    base.duplicate = !!raw.duplicate;
    return base;
  }

  function draftSnapshot() {
    var statuses = {};
    SECTIONS.forEach(function (section) {
      statuses[section.id] = sectionStats(section).status;
    });
    return {
      schema: DRAFT_SCHEMA,
      schemaVersion: DRAFT_SCHEMA_VERSION,
      surveyVersion: DATA.version,
      savedAt: new Date().toISOString(),
      current: state.current,
      reviewOpen: state.reviewOpen,
      successOpen: state.successOpen,
      answers: clone(state.answers),
      prefillEdited: clone(state.prefillEdited),
      sectionStatuses: statuses,
      submission: clone(state.submission)
    };
  }

  function validateAnswerValue(question, value) {
    var bad = { ok: false, reason: "Некорректное значение ответа: " + question.id + "." };
    var i;
    if (question.type === "repeat") {
      if (!Array.isArray(value)) return bad;
      for (i = 0; i < value.length; i += 1) {
        var itemCheck = validateRepeatItem(question, value[i]);
        if (!itemCheck.ok) return itemCheck;
      }
      return { ok: true };
    }
    if (question.type === "checkbox" || question.type === "cards" || question.type === "colors") {
      if (!Array.isArray(value)) return bad;
      var allowed = (question.options || []).map(function (option) { return option.value; });
      var unique = {};
      for (i = 0; i < value.length; i += 1) {
        if (typeof value[i] !== "string" || allowed.indexOf(value[i]) < 0 || unique[value[i]]) return bad;
        unique[value[i]] = true;
      }
      return { ok: true };
    }
    if (typeof value !== "string" || value.length > MAX_ANSWER_LENGTH) return bad;
    if (question.options && value !== "" && !question.options.some(function (option) { return option.value === value; })) return bad;
    return { ok: true };
  }

  function validateRepeatItem(question, item) {
    var bad = { ok: false, reason: "Некорректная карточка в вопросе: " + question.id + "." };
    if (!item || typeof item !== "object" || Array.isArray(item)) return bad;
    var fields = {};
    question.fields.forEach(function (field) { fields[field.key] = field; });
    var keys = Object.keys(item);
    for (var i = 0; i < keys.length; i += 1) {
      var key = keys[i];
      var value = item[key];
      if (key === "_id") {
        if (typeof value !== "string" || value.length > 40) return bad;
        continue;
      }
      if (key === "_collapsed") {
        if (typeof value !== "boolean") return bad;
        continue;
      }
      var field = fields[key];
      if (!field) return bad;
      if (field.type === "checkbox") {
        if (!Array.isArray(value)) return bad;
        var allowed = (field.options || []).map(function (option) { return option.value; });
        if (value.some(function (v) { return typeof v !== "string" || allowed.indexOf(v) < 0; })) return bad;
      } else if (field.type === "checkbox-one") {
        if (typeof value !== "boolean") return bad;
      } else if (field.type === "radio" || field.type === "select") {
        if (typeof value !== "string") return bad;
        if (value !== "" && (field.options || []).every(function (option) { return option.value !== value; })) return bad;
      } else if (typeof value !== "string" || value.length > MAX_ANSWER_LENGTH) {
        return bad;
      }
    }
    return { ok: true };
  }

  function validateSubmission(raw) {
    var bad = { ok: false, reason: "Некорректные служебные данные черновика." };
    var base = emptySubmission();
    if (raw === undefined || raw === null) return { ok: true, submission: base };
    if (typeof raw !== "object" || Array.isArray(raw)) return bad;
    if (raw.id != null) {
      if (typeof raw.id !== "string" || !/^IVB-\d{8}-[A-Z0-9]{6}$/.test(raw.id)) return bad;
      base.id = raw.id;
    }
    var dateKeys = ["createdAt", "sentAt", "receivedAt"];
    for (var i = 0; i < dateKeys.length; i += 1) {
      var key = dateKeys[i];
      if (raw[key] == null) continue;
      if (typeof raw[key] !== "string" || isNaN(Date.parse(raw[key]))) return bad;
      base[key] = raw[key];
    }
    if (raw.duplicate !== undefined && typeof raw.duplicate !== "boolean") return bad;
    base.duplicate = !!raw.duplicate;
    return { ok: true, submission: base };
  }

  function validateDraft(raw) {
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
      return { ok: false, reason: "Файл не содержит объект черновика." };
    }
    if (raw.schema !== DRAFT_SCHEMA) return { ok: false, reason: "Неизвестный формат черновика (поле schema)." };
    if (raw.schemaVersion !== DRAFT_SCHEMA_VERSION) return { ok: false, reason: "Неподдерживаемая версия формата черновика." };
    if (raw.surveyVersion !== DATA.version) {
      return { ok: false, reason: "Черновик создан в версии анкеты «" + raw.surveyVersion + "», текущая версия — «" + DATA.version + "»." };
    }
    if (typeof raw.savedAt !== "string" || isNaN(Date.parse(raw.savedAt))) {
      return { ok: false, reason: "В черновике отсутствует корректная дата сохранения." };
    }
    if (typeof raw.current !== "number" || raw.current % 1 !== 0 || raw.current < 0 || raw.current >= SECTIONS.length) {
      return { ok: false, reason: "Некорректный номер текущего раздела." };
    }
    if (typeof raw.reviewOpen !== "boolean") return { ok: false, reason: "Некорректное состояние навигации." };
    if (raw.successOpen !== undefined && typeof raw.successOpen !== "boolean") {
      return { ok: false, reason: "Некорректное состояние экрана отправки." };
    }
    if (!raw.answers || typeof raw.answers !== "object" || Array.isArray(raw.answers)) {
      return { ok: false, reason: "В черновике отсутствуют ответы." };
    }
    var keys = Object.keys(raw.answers);
    if (keys.length > 500) return { ok: false, reason: "Слишком много ответов в черновике." };
    var answers = {};
    for (var i = 0; i < keys.length; i += 1) {
      var key = keys[i];
      var isOther = key.slice(-7) === "__other";
      var baseId = isOther ? key.slice(0, -7) : key;
      var question = questionsById[baseId];
      if (!question) return { ok: false, reason: "Неизвестный идентификатор вопроса: " + baseId + "." };
      var value = raw.answers[key];
      if (isOther) {
        if (typeof value !== "string" || value.length > MAX_ANSWER_LENGTH) {
          return { ok: false, reason: "Некорректное уточнение к вопросу " + baseId + "." };
        }
      } else {
        var check = validateAnswerValue(question, value);
        if (!check.ok) return check;
      }
      answers[key] = value;
    }
    var prefillEdited = {};
    if (raw.prefillEdited !== undefined) {
      if (!raw.prefillEdited || typeof raw.prefillEdited !== "object" || Array.isArray(raw.prefillEdited)) {
        return { ok: false, reason: "Некорректные отметки о редактировании." };
      }
      var peKeys = Object.keys(raw.prefillEdited);
      for (var j = 0; j < peKeys.length; j += 1) {
        if (!questionsById[peKeys[j]] || typeof raw.prefillEdited[peKeys[j]] !== "boolean") {
          return { ok: false, reason: "Некорректные отметки о редактировании." };
        }
        prefillEdited[peKeys[j]] = raw.prefillEdited[peKeys[j]];
      }
    }
    var submissionCheck = validateSubmission(raw.submission);
    if (!submissionCheck.ok) return submissionCheck;
    return {
      ok: true,
      draft: {
        schema: DRAFT_SCHEMA,
        schemaVersion: DRAFT_SCHEMA_VERSION,
        surveyVersion: DATA.version,
        savedAt: raw.savedAt,
        current: raw.current,
        reviewOpen: raw.reviewOpen,
        successOpen: !!raw.successOpen,
        answers: answers,
        prefillEdited: prefillEdited,
        submission: submissionCheck.submission
      }
    };
  }

  function readStoredDraft() {
    var storage = getStorage();
    if (!storage) return { ok: false, reason: "unavailable" };
    var raw;
    try {
      raw = storage.getItem(STORAGE_KEY);
    } catch (error) {
      return { ok: false, reason: "unavailable" };
    }
    if (!raw) return { ok: true, draft: null };
    var parsed;
    try {
      parsed = JSON.parse(raw);
    } catch (error) {
      return { ok: false, reason: "corrupted", detail: "Сохранённые данные не являются корректным JSON." };
    }
    var result = validateDraft(parsed);
    if (!result.ok) return { ok: false, reason: "corrupted", detail: result.reason };
    return { ok: true, draft: result.draft };
  }

  function saveDraft(reason) {
    if (bootPending) return false;
    window.clearTimeout(saveTimer);
    setDraftStatus("saving");
    var storage = getStorage();
    if (!storage) {
      setDraftStatus("error", storageErrorText(lastStorageError) + " Ответы остаются в анкете до закрытия страницы.");
      return false;
    }
    try {
      storage.setItem(STORAGE_KEY, JSON.stringify(draftSnapshot()));
      lastSavedAt = new Date();
      setDraftStatus("saved", "Последнее сохранение: " + formatDateTime(lastSavedAt));
      return true;
    } catch (error) {
      setDraftStatus("error", storageErrorText(error) + " Ответы остаются в анкете до закрытия страницы.");
      return false;
    }
  }

  function scheduleSave() {
    if (bootPending) return;
    window.clearTimeout(saveTimer);
    setDraftStatus("saving");
    saveTimer = window.setTimeout(function () { saveDraft("auto"); }, 600);
  }

  function markChanged() {
    if (state.submission.sentAt) {
      state.submission.sentAt = null;
      state.submission.receivedAt = null;
      state.submission.duplicate = false;
    }
    scheduleSave();
  }

  function clearStoredDraft() {
    var storage = getStorage();
    if (storage) {
      try {
        storage.removeItem(STORAGE_KEY);
      } catch (error) {
        /* ignore */
      }
    }
    lastSavedAt = null;
    setDraftStatus("idle");
  }

  function applyDraft(draft, message) {
    state.answers = clone(draft.answers);
    state.prefillEdited = clone(draft.prefillEdited || {});
    state.current = draft.current;
    state.reviewOpen = !!draft.reviewOpen;
    state.successOpen = !!draft.successOpen && !!(draft.submission && draft.submission.sentAt);
    state.submission = normalizeSubmission(draft.submission);
    state.seq = 0;
    SECTIONS.forEach(function (section) {
      section.questions.forEach(function (question) {
        if (question.prefill !== undefined && state.answers[question.id] === undefined) {
          state.answers[question.id] = clone(question.prefill);
        }
        if (question.type === "repeat" && Array.isArray(state.answers[question.id])) {
          state.answers[question.id].forEach(function (item) {
            item._id = uid();
            if (typeof item._collapsed !== "boolean") item._collapsed = true;
          });
        }
      });
    });
    lastSavedAt = new Date(draft.savedAt);
    setDraftStatus("saved");
    if (state.reviewOpen) {
      if (state.successOpen) renderSuccess();
      else renderReview();
    } else {
      renderSection();
    }
    updateAll();
    if (message) showToast(message);
  }

  function resetSurvey() {
    state.answers = {};
    state.prefillInitial = {};
    state.prefillEdited = {};
    state.current = 0;
    state.reviewOpen = false;
    state.successOpen = false;
    state.seq = 0;
    state.submission = emptySubmission();
    initAnswers();
    renderSection();
    updateAll();
  }

  /* --- Модальные окна --- */

  var modalOnClose = null;
  var modalDismissible = true;
  var modalLastFocus = null;

  function openModal(config) {
    if (modal.hidden) modalLastFocus = document.activeElement;
    modalTitle.textContent = config.title || "";
    modalBody.innerHTML = "";
    modalActions.innerHTML = "";
    (config.body || []).forEach(function (node) { modalBody.appendChild(node); });
    (config.actions || []).forEach(function (node) { modalActions.appendChild(node); });
    modalDismissible = config.dismissible !== false;
    modalClose.hidden = !modalDismissible;
    modalOnClose = config.onClose || null;
    modal.hidden = false;
    document.body.classList.add("modal-open");
    var focusTarget = modalActions.querySelector("button:not([disabled]), input, a") ||
      modalBody.querySelector("input, select, textarea, button:not([disabled]), a") ||
      (modalDismissible ? modalClose : null);
    if (focusTarget) {
      window.setTimeout(function () { focusTarget.focus(); }, 30);
    }
  }

  function closeModal(silent) {
    if (modal.hidden) return;
    modal.hidden = true;
    document.body.classList.remove("modal-open");
    var callback = modalOnClose;
    modalOnClose = null;
    modalBody.innerHTML = "";
    modalActions.innerHTML = "";
    if (modalLastFocus && modalLastFocus.focus) modalLastFocus.focus();
    modalLastFocus = null;
    if (!silent && callback) callback();
  }

  function trapModalFocus(event) {
    if (event.key !== "Tab" || modal.hidden) return;
    var focusables = Array.prototype.slice.call(modal.querySelectorAll(
      "button:not([disabled]), [href], input:not([type=hidden]):not([disabled]), select, textarea"
    )).filter(function (element) { return element.offsetParent !== null; });
    if (!focusables.length) return;
    var first = focusables[0];
    var last = focusables[focusables.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && !modal.hidden && modalDismissible) {
      event.preventDefault();
      closeModal();
      return;
    }
    trapModalFocus(event);
  });

  modalClose.addEventListener("click", function () { closeModal(); });
  modalBackdrop.addEventListener("click", function () { if (modalDismissible) closeModal(); });

  /* --- Диалоги черновика --- */

  function initDraft() {
    var result = readStoredDraft();
    bootPending = true;
    if (result.ok && result.draft) {
      showRestoreDialog(result.draft);
      return;
    }
    if (!result.ok && result.reason === "corrupted") {
      showCorruptedDialog(result.detail);
      return;
    }
    bootPending = false;
    if (!result.ok && result.reason === "unavailable") {
      setDraftStatus("error", "Браузерное хранилище недоступно: черновик не будет сохранён.");
    } else {
      setDraftStatus("idle");
    }
  }

  function showRestoreDialog(draft) {
    lastSavedAt = new Date(draft.savedAt);
    setDraftStatus("saved");
    var continueBtn = h("button", {
      class: "btn btn-primary",
      type: "button",
      onclick: function () { closeModal(true); bootPending = false; applyDraft(draft, "Черновик восстановлен."); }
    }, "Продолжить заполнение");
    var restartBtn = h("button", {
      class: "btn btn-ghost",
      type: "button",
      onclick: function () {
        closeModal(true);
        confirmClearDraft(
          function () { bootPending = false; resetSurvey(); showToast("Черновик удалён. Анкета начата заново."); },
          function () { showRestoreDialog(draft); }
        );
      }
    }, "Начать заново");

    openModal({
      title: "Продолжить заполнение?",
      body: [
        h("p", { class: "modal-text" }, "Найден сохранённый черновик от " + formatDateTime(new Date(draft.savedAt)) + "."),
        h("p", { class: "modal-text modal-text--muted" }, "Черновик хранится в этом браузере на этом устройстве. Для переноса на другое устройство используйте экспорт и импорт черновика."),
        h("p", { class: "modal-text modal-text--muted" }, "Можно продолжить с сохранёнными ответами или начать заново с удалением черновика.")
      ],
      actions: [restartBtn, continueBtn],
      onClose: function () { bootPending = false; applyDraft(draft, "Черновик восстановлен."); }
    });
  }

  function showCorruptedDialog(detail) {
    openModal({
      title: "Черновик повреждён",
      body: [
        h("p", { class: "modal-text" }, "Сохранённые данные не удалось прочитать, поэтому они не загружены."),
        h("p", { class: "modal-text modal-text--muted" }, detail || "Данные повреждены или созданы в несовместимой версии."),
        h("p", { class: "modal-text modal-text--muted" }, "Введённые ранее ответы не потеряны на странице: анкета открыта заново. Повреждённые данные можно удалить.")
      ],
      actions: [
        h("button", {
          class: "btn btn-ghost", type: "button",
          onclick: function () { closeModal(true); bootPending = false; }
        }, "Продолжить без восстановления"),
        h("button", {
          class: "btn btn-danger", type: "button",
          onclick: function () { clearStoredDraft(); closeModal(true); bootPending = false; showToast("Повреждённый черновик удалён."); }
        }, "Удалить повреждённые данные")
      ],
      onClose: function () { bootPending = false; }
    });
  }

  function confirmClearDraft(onConfirm, onCancel) {
    openModal({
      title: "Удалить сохранённый черновик?",
      body: [
        h("p", { class: "modal-text" }, "Все сохранённые в этом браузере ответы будут удалены. Это действие нельзя отменить."),
        h("p", { class: "modal-text modal-text--muted" }, "Скачайте резервную копию, если хотите сохранить черновик.")
      ],
      actions: [
        h("button", { class: "btn btn-ghost", type: "button", onclick: function () { closeModal(true); if (onCancel) onCancel(); } }, "Отмена"),
        h("button", {
          class: "btn btn-danger", type: "button",
          onclick: function () { clearStoredDraft(); closeModal(true); if (onConfirm) onConfirm(); }
        }, "Удалить черновик")
      ],
      onClose: onCancel
    });
  }

  function openDraftDialog(errorMessage) {
    var body = [
      h("p", { class: "modal-text" }, lastSavedAt
        ? "Последнее сохранение: " + formatDateTime(lastSavedAt) + "."
        : "Черновик ещё не сохранён в этом браузере."),
      h("p", { class: "modal-text modal-text--muted" }, "Черновик хранится в этом браузере на этом устройстве. Для переноса на другое устройство используйте экспорт и импорт."),
      h("p", { class: "modal-text modal-text--muted" }, "Ссылка на страницу не является защитой: не открывайте анкету с чужими ответами на общих устройствах.")
    ];
    if (errorMessage) body.push(h("p", { class: "modal-error", role: "alert" }, errorMessage));

    openModal({
      title: "Черновик",
      body: body,
      actions: [
        h("button", {
          class: "btn btn-ghost", type: "button",
          onclick: function () {
            confirmClearDraft(
              function () { openDraftDialog("Черновик удалён."); },
              function () { openDraftDialog(); }
            );
          }
        }, "Удалить"),
        h("button", {
          class: "btn btn-ghost", type: "button",
          onclick: function () {
            downloadFile("BRIEF_DRAFT_BACKUP_" + dateStamp() + ".json", JSON.stringify(draftSnapshot(), null, 2), "application/json");
            openDraftDialog("Резервная копия черновика скачана.");
          }
        }, "Скачать копию"),
        h("button", {
          class: "btn btn-ghost", type: "button",
          onclick: function () { pickDraftFile(); }
        }, "Восстановить из файла"),
        h("button", { class: "btn btn-primary", type: "button", onclick: function () { closeModal(true); } }, "Закрыть")
      ]
    });
  }

  function openHelpDialog() {
    openModal({
      title: "Как заполнить анкету",
      body: [
        h("p", { class: "modal-text" }, "Отвечайте в удобном темпе. Обязательные вопросы отмечены звёздочкой; остальные можно пропустить и вернуться позже."),
        h("p", { class: "modal-text" }, "Черновик сохраняется автоматически в этом браузере на этом устройстве. Если закрыть браузер, при следующем открытии появится предложение продолжить заполнение. Между устройствами черновик не переносится автоматически: используйте «Скачать копию» и «Восстановить из файла» в меню черновика."),
        h("p", { class: "modal-text" }, "После шестого раздела откроется экран проверки: там можно вернуться к любому разделу, скачать ответы в JSON или Markdown и отправить анкету."),
        h("p", { class: "modal-text modal-text--muted" }, "Любой ответ можно изменить до отправки. Контакты попадут на будущий сайт только с вашего отдельного согласия.")
      ],
      actions: [
        h("button", { class: "btn btn-primary", type: "button", onclick: function () { closeModal(true); } }, "Понятно")
      ]
    });
  }

  function openImportConfirm(draft) {
    openModal({
      title: "Заменить текущий черновик?",
      body: [
        h("p", { class: "modal-text" }, "Файл содержит черновик от " + formatDateTime(new Date(draft.savedAt)) + " (версия анкеты " + draft.surveyVersion + ")."),
        h("p", { class: "modal-text modal-text--muted" }, "Текущие ответы будут заменены. Рекомендуется сначала скачать резервную копию текущего черновика.")
      ],
      actions: [
        h("button", { class: "btn btn-ghost", type: "button", onclick: function () { closeModal(true); openDraftDialog(); } }, "Отмена"),
        h("button", {
          class: "btn btn-primary", type: "button",
          onclick: function () {
            closeModal(true);
            bootPending = false;
            applyDraft(draft, "Черновик загружен из файла.");
            saveDraft("import");
          }
        }, "Заменить черновик")
      ]
    });
  }

  function pickDraftFile() {
    var input = h("input", { type: "file", accept: ".json,application/json", class: "visually-hidden" });
    input.addEventListener("change", function () {
      var file = input.files && input.files[0];
      if (!file) { input.remove(); return; }
      if (file.size > MAX_IMPORT_BYTES) {
        input.remove();
        openDraftDialog("Файл слишком большой: максимум 2 МБ.");
        return;
      }
      var reader = new FileReader();
      reader.onload = function () {
        var parsed;
        try {
          parsed = JSON.parse(String(reader.result));
        } catch (error) {
          openDraftDialog("Файл не является корректным JSON.");
          input.remove();
          return;
        }
        var check = validateDraft(parsed);
        if (!check.ok) {
          openDraftDialog("Файл не принят: " + check.reason);
          input.remove();
          return;
        }
        openImportConfirm(check.draft);
        input.remove();
      };
      reader.onerror = function () {
        openDraftDialog("Не удалось прочитать файл.");
        input.remove();
      };
      reader.readAsText(file, "utf-8");
    });
    document.body.appendChild(input);
    input.click();
  }

  /* ------------------------------------------------------------------------
     Экспорт ответов, итоговая проверка и отправка
     ------------------------------------------------------------------------ */

  function downloadFile(filename, text, mime) {
    var blob = new Blob([text], { type: mime + ";charset=utf-8" });
    var url = URL.createObjectURL(blob);
    var link = h("a", { href: url, download: filename });
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
  }

  function collectLinks() {
    var links = [];
    SECTIONS.forEach(function (section) {
      section.questions.forEach(function (question) {
        if (!isVisible(question)) return;
        if (question.validate === "url" && !isEmptyValue(state.answers[question.id])) {
          links.push({ label: question.text, value: state.answers[question.id] });
        }
        if (question.type === "repeat" && Array.isArray(state.answers[question.id])) {
          state.answers[question.id].forEach(function (item) {
            if (!isEmptyValue(item.link)) {
              links.push({ label: (question.itemLabel || "Запись") + " " + (item.name || ""), value: item.link });
            }
          });
        }
      });
    });
    return links;
  }

  function missingRequired() {
    var missing = [];
    SECTIONS.forEach(function (section) {
      section.questions.filter(isVisible).forEach(function (question) {
        if (question.required && !isAnswered(question)) missing.push({ section: section, question: question });
      });
    });
    return missing;
  }

  function buildAnswersExport() {
    var payload = buildPayload();
    var stats = progressStats();
    return {
      schema: "irina-vasenina-brief/answers",
      schemaVersion: 1,
      projectId: "irina-vasenina-brief",
      survey: payload.survey,
      surveyVersion: payload.version,
      client: "Ирина Васенина",
      submissionId: state.submission.id || null,
      createdAt: state.submission.createdAt || null,
      exportedAt: new Date().toISOString(),
      sentAt: state.submission.sentAt || null,
      status: state.submission.sentAt ? "sent-test" : "draft-export",
      progress: { percent: stats.percent, requiredDone: stats.done, requiredTotal: stats.total },
      sections: payload.sections
    };
  }

  function mdSafe(value) {
    return String(value == null ? "" : value)
      .replace(/\r\n/g, "\n")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function optionText(options, value) {
    var option = (options || []).filter(function (o) { return o.value === value; })[0];
    return option ? option.label : value;
  }

  function repeatFieldText(field, value) {
    if (field.type === "checkbox" && Array.isArray(value)) {
      return value.map(function (v) { return optionText(field.options, v); }).join(", ");
    }
    if (field.type === "checkbox-one") return value ? "Да" : "Нет";
    if (field.type === "radio" || field.type === "select") return optionText(field.options, value);
    return String(value);
  }

  function markdownAnswer(question) {
    if (question.type === "repeat") {
      var items = exportRepeatItems(question);
      if (!items.length) return ["_Не заполнено._"];
      var lines = [];
      items.forEach(function (item, index) {
        var title = question.itemTitleField ? item[question.itemTitleField] : "";
        lines.push("**" + (question.itemLabel || "Запись") + " " + (index + 1) + (title ? " — " + mdSafe(title) : "") + "**");
        question.fields.forEach(function (field) {
          if (field.showIfField && item[field.showIfField.key] !== field.showIfField.equals) return;
          var value = item[field.key];
          if (isEmptyValue(value)) return;
          lines.push("- " + field.label + ": " + mdSafe(repeatFieldText(field, value)));
        });
        lines.push("");
      });
      return lines;
    }
    if (question.type === "colors") {
      var selected = state.answers[question.id] || [];
      if (!selected.length) return ["_Не заполнено._"];
      return [selected.map(function (value) {
        var option = (question.options || []).filter(function (o) { return o.value === value; })[0];
        return option ? option.label + " (" + option.hex + ")" : value;
      }).join(", ")];
    }
    var text = formatAnswer(question);
    return [text ? mdSafe(text) : "_Не заполнено._"];
  }

  function buildMarkdown() {
    var lines = [];
    lines.push("# " + DATA.title);
    lines.push("");
    lines.push("- Заказчик: Ирина Васенина");
    lines.push("- Дата формирования: " + formatDateTime(new Date()));
    lines.push("- Версия анкеты: " + DATA.version);
    if (state.submission.id) lines.push("- Идентификатор анкеты: " + state.submission.id);
    lines.push("- Статус: " + (state.submission.sentAt
      ? "отправлено в тестовом режиме " + formatDateTime(new Date(state.submission.sentAt))
      : "черновик"));
    lines.push("");

    SECTIONS.forEach(function (section) {
      lines.push("## " + section.num + ". " + section.label);
      lines.push("");
      section.questions.filter(isVisible).forEach(function (question) {
        lines.push("### " + mdSafe(question.text));
        lines.push("");
        markdownAnswer(question).forEach(function (line) { lines.push(line); });
        lines.push("");
      });
    });

    var links = collectLinks();
    if (links.length) {
      lines.push("## Ссылки");
      lines.push("");
      links.forEach(function (link) { lines.push("- " + mdSafe(link.label) + ": " + mdSafe(link.value)); });
      lines.push("");
    }

    lines.push("## Незаполненные применимые вопросы");
    lines.push("");
    var unanswered = [];
    SECTIONS.forEach(function (section) {
      section.questions.filter(isVisible).forEach(function (question) {
        if (isAnswered(question)) return;
        unanswered.push("- " + section.num + " · " + mdSafe(question.text) + (question.required ? " (обязательный)" : ""));
      });
    });
    if (unanswered.length) unanswered.forEach(function (line) { lines.push(line); });
    else lines.push("Все применимые вопросы заполнены.");
    lines.push("");
    lines.push("---");
    lines.push("Документ сформирован интерактивной анкетой. Персональные данные не отправлялись автоматически.");
    return lines.join("\n");
  }

  function randomToken(length) {
    var chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    var out = "";
    if (window.crypto && window.crypto.getRandomValues) {
      var values = new Uint32Array(length);
      window.crypto.getRandomValues(values);
      for (var i = 0; i < length; i += 1) out += chars[values[i] % chars.length];
    } else {
      for (var j = 0; j < length; j += 1) out += chars[Math.floor(Math.random() * chars.length)];
    }
    return out;
  }

  function ensureSubmissionId() {
    if (!state.submission.id) {
      var now = new Date();
      var datePart = "" + now.getFullYear() + pad2(now.getMonth() + 1) + pad2(now.getDate());
      state.submission.id = "IVB-" + datePart + "-" + randomToken(6);
      state.submission.createdAt = now.toISOString();
      saveDraft("submission-id");
    }
    return state.submission.id;
  }

  function sendAdapterInfo() {
    if (window.BRIEF_SEND_ADAPTER && typeof window.BRIEF_SEND_ADAPTER.send === "function") {
      return { mode: "test", label: window.BRIEF_SEND_ADAPTER.label || "Тестовый режим", send: window.BRIEF_SEND_ADAPTER.send };
    }
    var config = window.BRIEF_SEND_CONFIG || {};
    if (config.endpoint) {
      return {
        mode: "live",
        label: "Отправка на сервер проекта",
        send: function (payload) {
          return fetch(config.endpoint, {
            method: "POST",
            mode: "no-cors",
            headers: { "Content-Type": "text/plain;charset=utf-8" },
            body: JSON.stringify(payload)
          }).then(function () {
            return pollSubmissionStatus(config.statusEndpoint || config.endpoint, payload.submissionId, config.statusTimeoutMs);
          });
        }
      };
    }
    return { mode: "disabled", label: "Отправка не подключена", send: null };
  }

  /**
   * Подтверждение записи без CORS: POST отправляется как no-cors (ответ
   * непрозрачный), а факт записи проверяется через JSONP-опрос doGet.
   * Такой подход не считает no-cors подтверждением.
   */
  function pollSubmissionStatus(endpoint, submissionId, timeoutMs) {
    var deadline = Date.now() + (timeoutMs || 20000);
    var attempt = 0;
    return new Promise(function (resolve, reject) {
      function next() {
        if (Date.now() > deadline) {
          var error = new Error("Результат отправки неизвестен: сервер не подтвердил запись.");
          error.code = "UNKNOWN";
          reject(error);
          return;
        }
        attempt += 1;
        var callbackName = "__brief_status_" + Date.now() + "_" + attempt;
        var script = document.createElement("script");
        var settled = false;
        var timer = window.setTimeout(function () {
          if (settled) return;
          settled = true;
          cleanup();
          next();
        }, 4000);

        function cleanup() {
          window.clearTimeout(timer);
          try { delete window[callbackName]; } catch (cleanupError) { window[callbackName] = undefined; }
          if (script.parentNode) script.parentNode.removeChild(script);
        }

        window[callbackName] = function (data) {
          if (settled) return;
          settled = true;
          cleanup();
          if (data && data.ok === true && data.received === true && data.submissionId === submissionId) {
            resolve({
              ok: true,
              duplicate: false,
              submissionId: submissionId,
              receivedAt: typeof data.receivedAt === "string" ? data.receivedAt : null
            });
          } else {
            window.setTimeout(next, 1200);
          }
        };
        script.onerror = function () {
          if (settled) return;
          settled = true;
          cleanup();
          window.setTimeout(next, 1200);
        };
        script.src = endpoint + (endpoint.indexOf("?") >= 0 ? "&" : "?") +
          "action=status&id=" + encodeURIComponent(submissionId) +
          "&callback=" + encodeURIComponent(callbackName) + "&_=" + attempt;
        document.head.appendChild(script);
      }
      next();
    });
  }

  var CONSENT_VERSION = "2026-12-20";

  function buildSubmissionPayload() {
    var answers = buildAnswersExport();
    return {
      schema: "irina-vasenina-brief/submission",
      schemaVersion: 1,
      submissionId: ensureSubmissionId(),
      surveyVersion: DATA.version,
      project: DATA.title,
      client: "Ирина Васенина",
      createdAt: state.submission.createdAt,
      sentAt: new Date().toISOString(),
      consent: { given: true, at: new Date().toISOString(), textVersion: CONSENT_VERSION },
      progress: answers.progress,
      sections: answers.sections
    };
  }

  var sending = false;

  function requestSend() {
    if (sending) return;
    var missing = missingRequired();
    if (missing.length) {
      showToast("Незаполненных обязательных вопросов: " + missing.length + ".");
      var missingBox = reviewContent.querySelector(".review-box--missing");
      if (missingBox) {
        missingBox.scrollIntoView({ block: "center", behavior: "smooth" });
        missingBox.classList.add("is-attention");
        window.setTimeout(function () { missingBox.classList.remove("is-attention"); }, 1600);
      }
      return;
    }
    var adapter = sendAdapterInfo();
    var stats = progressStats();
    var confirmBtn = h("button", {
      class: "btn btn-primary",
      type: "button",
      disabled: true,
      onclick: function () { performSend(); }
    }, adapter.mode === "disabled" ? "Отправка не подключена" : "Отправить анкету");

    var consentBox = h("input", { type: "checkbox", id: "send-consent" });
    var consentLabel = h("label", { class: "consent-check", for: "send-consent" },
      consentBox,
      h("span", null, "Я даю согласие на обработку моих ответов для подготовки сайта-портфолио.")
    );
    var consentNotice = h("details", { class: "consent-notice" },
      h("summary", null, "Как обрабатываются мои данные"),
      h("p", null, "Ответы используются только для разработки сайта-портфолио Ирины Васениной. Черновик хранится в этом браузере на этом устройстве. После отправки ответы сохраняются в закрытой Google Таблице разработчика; публичного доступа к ним нет. Используются сервисы Google, поэтому данные могут обрабатываться за пределами Российской Федерации: вопросы локализации и трансграничной передачи ещё не урегулированы. Контакты публикуются только с отдельного согласия. Черновик можно удалить в анкете, а удаление отправленных данных можно запросить у разработчика.")
    );
    consentBox.addEventListener("change", function () {
      confirmBtn.disabled = !consentBox.checked || adapter.mode === "disabled";
    });

    openModal({
      title: "Отправить анкету?",
      body: [
        h("p", { class: "modal-text" }, "Проверка ответов выполнена. К отправке подготовлены обязательные ответы: " + stats.done + " из " + stats.total + ", включая карточки и ссылки. Скрытые условные ответы не отправляются."),
        h("p", { class: "modal-text modal-text--muted" }, adapter.mode === "test"
          ? "Отправка выполняется в тестовом режиме: данные записываются в локальный адаптер этого браузера и не передаются в интернет."
          : adapter.mode === "disabled"
            ? "Отправка ещё не подключена. Ответы можно скачать в JSON или Markdown."
            : "Ответы будут отправлены на сервер проекта."),
        h("p", { class: "modal-text modal-text--muted" }, "Повторная отправка не создаст дубликат: анкета имеет уникальный идентификатор."),
        consentNotice,
        consentLabel
      ],
      actions: [
        h("button", { class: "btn btn-ghost", type: "button", onclick: function () { closeModal(true); } }, "Отмена"),
        confirmBtn
      ]
    });
  }

  function sendErrorText(error) {
    if (!error) return "Не удалось отправить анкету.";
    if (error.code === "UNKNOWN") return "Результат отправки неизвестен: сервер не ответил.";
    var message = String(error.message || "");
    if (!message || /failed to fetch|networkerror|load failed|network request failed/i.test(message)) {
      return "Нет соединения или сервер недоступен.";
    }
    return message;
  }

  function performSend() {
    if (sending) return;
    var adapter = sendAdapterInfo();
    if (!adapter.send) return;
    sending = true;
    closeModal(true);
    var sendBtn = document.getElementById("send-btn");
    var messageBox = document.getElementById("send-message");
    if (sendBtn) { sendBtn.disabled = true; sendBtn.textContent = "Отправка…"; }
    if (messageBox) { messageBox.className = "send-message"; messageBox.textContent = "Отправка ответов…"; }

    var payload = buildSubmissionPayload();
    adapter.send(payload).then(function (result) {
      sending = false;
      toast.classList.remove("is-visible");
      state.submission.sentAt = new Date().toISOString();
      state.submission.receivedAt = result.receivedAt || state.submission.sentAt;
      state.submission.duplicate = !!result.duplicate;
      state.successOpen = true;
      saveDraft("sent");
      renderSuccess();
      updateAll();
      scrollWorkspaceTop();
    }).catch(function (error) {
      sending = false;
      var isUnknown = !!(error && error.code === "UNKNOWN");
      if (messageBox) {
        messageBox.className = "send-message is-error";
        messageBox.textContent = isUnknown
          ? "Результат отправки неизвестен: сервер не ответил. Ответы сохранены. Повторите отправку — дубликат не создастся."
          : sendErrorText(error) + " Ответы сохранены в анкете.";
      }
      if (sendBtn) {
        sendBtn.disabled = false;
        sendBtn.textContent = isUnknown ? "Проверить и повторить" : "Повторить отправку";
      }
      showToast(isUnknown ? "Результат отправки неизвестен. Ответы сохранены." : "Отправка не выполнена. Ответы сохранены.");
    });
  }

  function renderSuccess() {
    var adapter = sendAdapterInfo();
    var isTest = adapter.mode === "test";
    sectionTitle.textContent = "Ответы приняты";
    sectionLead.textContent = isTest
      ? "Анкета записана локальным тестовым адаптером. Это не реальная отправка на сервер."
      : "Сервер подтвердил получение ответов.";
    sectionContent.hidden = true;
    sectionContent.innerHTML = "";
    reviewContent.hidden = false;
    reviewContent.innerHTML = "";

    reviewContent.appendChild(h("section", { class: "success-panel" },
      h("p", { class: "success-badge", text: isTest ? "Тестовый режим" : "Отправлено" }),
      h("h3", { class: "success-title", text: state.submission.duplicate ? "Анкета уже была принята" : "Анкета успешно записана" }),
      h("p", { class: "success-text" }, isTest
        ? "Ответы сохранены в журнале тестового адаптера этого браузера. Они не отправлены в интернет и не сохранены на сервере."
        : "Ответы получены сервером проекта."),
      h("dl", { class: "success-meta" },
        h("dt", { text: "Идентификатор анкеты" }), h("dd", { text: state.submission.id || "—" }),
        h("dt", { text: "Дата отправки" }), h("dd", { text: formatDateTime(new Date(state.submission.sentAt)) }),
        h("dt", { text: "Статус" }), h("dd", { text: state.submission.duplicate ? "Повторная отправка: дубликат не создан" : "Принято" })
      ),
      h("div", { class: "success-actions" },
        h("button", {
          class: "btn btn-primary", type: "button",
          onclick: function () { downloadFile("CLIENT_ANSWERS.json", JSON.stringify(buildAnswersExport(), null, 2), "application/json"); }
        }, "Скачать JSON"),
        h("button", {
          class: "btn btn-ghost", type: "button",
          onclick: function () { downloadFile("CLIENT_ANSWERS.md", buildMarkdown(), "text/markdown"); }
        }, "Скачать Markdown"),
        h("button", {
          class: "btn btn-ghost", type: "button",
          onclick: function () { state.successOpen = false; renderReview(); updateAll(); }
        }, "Вернуться к проверке")
      ),
      h("p", { class: "success-note", text: isTest
        ? "Это тестовый режим: данные записаны только в локальный адаптер браузера."
        : "Копия ответов доступна для скачивания. Не передавайте файлы с персональными данными третьим лицам." })
    ));
  }

  function reviewActionsSection() {
    var adapter = sendAdapterInfo();
    var sent = !!state.submission.sentAt;
    var sendBtn = h("button", {
      class: "btn btn-primary",
      type: "button",
      id: "send-btn",
      disabled: sent || adapter.mode === "disabled",
      onclick: requestSend
    }, sent ? "Анкета отправлена" : adapter.mode === "disabled" ? "Отправка не подключена" : "Отправить анкету");

    var actions = [
      h("button", {
        class: "btn btn-ghost", type: "button", id: "export-json",
        onclick: function () { downloadFile("CLIENT_ANSWERS.json", JSON.stringify(buildAnswersExport(), null, 2), "application/json"); }
      }, "Скачать JSON"),
      h("button", {
        class: "btn btn-ghost", type: "button", id: "export-md",
        onclick: function () { downloadFile("CLIENT_ANSWERS.md", buildMarkdown(), "text/markdown"); }
      }, "Скачать Markdown")
    ];
    if (sent) {
      actions.push(h("button", {
        class: "btn btn-ghost", type: "button",
        onclick: function () { state.successOpen = true; renderSuccess(); updateAll(); }
      }, "Открыть экран отправки"));
    } else {
      actions.push(sendBtn);
    }

    var adapterNote = adapter.mode === "test"
      ? "Отправка работает в тестовом режиме: данные записываются в локальный адаптер этого браузера и не передаются в интернет."
      : adapter.mode === "disabled"
        ? "Отправка ещё не подключена: серверный адрес не настроен. Ответы можно скачать в JSON или Markdown."
        : "Ответы будут отправлены на сервер проекта.";

    return h("section", { class: "review-submit" },
      h("h3", { class: "review-box-title", text: "Экспорт и отправка" }),
      h("p", { class: "review-submit-note" }, adapterNote),
      h("p", { class: "send-readiness " + (missingRequired().length ? "is-missing" : "is-ready") },
        missingRequired().length
          ? "Не хватает обязательных ответов: " + missingRequired().length + ". Их нужно заполнить перед отправкой."
          : "Все обязательные ответы заполнены. Анкета готова к отправке."),
      h("div", { class: "review-actions-row" }, actions),
      h("p", { class: "review-submit-hint" }, sent
        ? "Черновик отмечен как отправленный (тестовый режим), идентификатор: " + state.submission.id + ". При изменении ответов отметка снимется."
        : "Перед отправкой проверьте ответы: обязательные поля уже проверены, но содержание лучше перечитать."),
      h("p", { class: "send-message", id: "send-message", role: "status", "aria-live": "polite" })
    );
  }

  /* ------------------------------------------------------------------------
     Служебные действия
     ------------------------------------------------------------------------ */

  var toastTimer = null;
  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { toast.classList.remove("is-visible"); }, 4200);
  }

  nextBtn.addEventListener("click", function () {
    if (state.reviewOpen) return;
    var section = SECTIONS[state.current];
    if (!validateSection(section)) {
      showToast("Проверьте отмеченные поля.");
      return;
    }
    if (state.current < SECTIONS.length - 1) goTo(state.current + 1);
    else openReview();
  });

  backBtn.addEventListener("click", function () {
    if (state.reviewOpen) {
      goTo(SECTIONS.length - 1);
      return;
    }
    if (state.current > 0) goTo(state.current - 1);
  });

  draftBtn.addEventListener("click", function () {
    var saved = saveDraft("manual");
    if (saved) showToast("Черновик сохранён в этом браузере.");
    else showToast("Не удалось сохранить черновик. Ответы остались в анкете.");
  });

  draftStatusBtn.addEventListener("click", function () {
    openDraftDialog();
  });

  helpBtn.addEventListener("click", function () {
    openHelpDialog();
  });

  /* ------------------------------------------------------------------------
     Старт
     ------------------------------------------------------------------------ */

  registerQuestions();
  initAnswers();
  renderNav();
  renderSection();
  updateAll();
  initDraft();

  /* Небольшой API для тестирования и будущей интеграции:
     не содержит персональных данных и не сохраняет их. */
  window.BRIEF_APP = {
    goTo: goTo,
    openReview: openReview,
    getState: function () { return state; },
    getPayload: buildPayload,
    getProgress: progressStats,
    saveDraft: saveDraft,
    readDraft: readStoredDraft,
    clearDraft: clearStoredDraft,
    applyDraft: applyDraft,
    validateDraft: validateDraft,
    exportAnswers: buildAnswersExport,
    exportMarkdown: buildMarkdown,
    requestSend: requestSend,
    getDraftStatus: function () { return saveState; },
    getLastSavedAt: function () { return lastSavedAt ? lastSavedAt.toISOString() : null; },
    setTestSendMode: function (mode) {
      if (window.BRIEF_SEND_ADAPTER) window.BRIEF_SEND_ADAPTER.setMode(mode);
    },
    resetSurvey: resetSurvey
  };
})();
