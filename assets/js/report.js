// Error reports on posts. Select a sentence and press the button that appears,
// or use the link under the post. Anonymous; the report is emailed to the owner
// by ask-worker (POST /api/posts). Selected text is only ever set as text.
(function () {
  const API = document.currentScript.dataset.api.replace(/\/+$/, "");
  const MAX_QUOTE = 500;
  const T = document.documentElement.lang === "en"
    ? {
        report: "Report a mistake",
        here: "Something's wrong here",
        close: "Close",
        send: "Send",
        how: "What's wrong with it?",
        where: "What's wrong, and where?",
        sending: "Sending…",
        thanks: "Thank you! I'll take a look.",
        limit: "Too many reports in a short time. Please try again in a little while.",
        fail: "It didn't go through. Please try again in a moment.",
      }
    : {
        report: "오류 오타 신고",
        here: "여기 틀렸어요",
        close: "닫기",
        send: "보내기",
        how: "어떻게 틀렸나요?",
        where: "어디가 어떻게 틀렸나요?",
        sending: "보내는 중…",
        thanks: "감사합니다! 확인할게요.",
        limit: "잠깐 사이에 많이 보내서 막혔어요. 조금 뒤에 다시 보내주세요.",
        fail: "못 보냈어요. 잠시 뒤에 다시 눌러주세요.",
      };

  document.addEventListener("DOMContentLoaded", () => {
    const content = document.querySelector("article .content");
    if (!content) return;
    const title = document.querySelector("article h1")?.textContent.trim() || document.title;

    content.insertAdjacentHTML(
      "afterend",
      `<p class="report-line"><button type="button" class="report-open">${T.report}</button></p>`
    );
    document.body.insertAdjacentHTML(
      "beforeend",
      `<button type="button" class="report-float" hidden>${T.here}</button>
       <dialog class="report" aria-labelledby="report-title">
         <form>
           <h2 id="report-title">${T.report}</h2>
           <blockquote class="report-quote" hidden></blockquote>
           <label for="report-note"></label>
           <textarea id="report-note" rows="3" maxlength="1000" required></textarea>
           <input class="report-hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
           <p class="report-status" role="status"></p>
           <div class="report-actions">
             <button type="button" class="report-cancel">${T.close}</button>
             <button type="submit" class="report-send">${T.send}</button>
           </div>
         </form>
       </dialog>`
    );

    const float = document.querySelector(".report-float");
    const dialog = document.querySelector("dialog.report");
    const form = dialog.querySelector("form");
    const quoteBox = dialog.querySelector(".report-quote");
    const label = dialog.querySelector("label");
    const note = dialog.querySelector("textarea");
    const status = dialog.querySelector(".report-status");
    const send = dialog.querySelector(".report-send");
    const cancel = dialog.querySelector(".report-cancel");
    let selected = "";
    let quote = "";

    // ---- floating button next to the selection ----
    function updateFloat() {
      const sel = window.getSelection();
      const text = sel.toString().replace(/\s+/g, " ").trim();
      const inside =
        sel.rangeCount && content.contains(sel.getRangeAt(0).commonAncestorContainer);
      const rects = inside ? sel.getRangeAt(0).getClientRects() : [];
      const end = rects[rects.length - 1];
      if (dialog.open || !end || text.length < 2) {
        float.hidden = true;
        return;
      }
      selected = text.slice(0, MAX_QUOTE);
      float.hidden = false;
      const maxLeft = document.documentElement.clientWidth - float.offsetWidth - 12;
      float.style.left = Math.max(12, Math.min(end.right, maxLeft)) + window.scrollX + "px";
      float.style.top = end.bottom + window.scrollY + 8 + "px";
    }
    let timer;
    document.addEventListener("selectionchange", () => {
      clearTimeout(timer);
      timer = setTimeout(updateFloat, 200);
    });
    // Keep the selection while the button is being pressed.
    float.addEventListener("pointerdown", (e) => e.preventDefault());

    // ---- dialog ----
    // An explanation is required: no text, no sending.
    function updateSend() {
      send.disabled = !note.value.trim();
    }
    note.addEventListener("input", updateSend);

    function open(text) {
      quote = text;
      quoteBox.textContent = text;
      quoteBox.hidden = !text;
      label.textContent = text ? T.how : T.where;
      status.textContent = "";
      note.hidden = label.hidden = send.hidden = false;
      updateSend();
      float.hidden = true;
      dialog.showModal();
      note.focus();
    }
    float.addEventListener("click", () => open(selected));
    document.querySelector(".report-open").addEventListener("click", () => open(""));
    cancel.addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", (e) => {
      if (e.target !== dialog) return;
      const r = dialog.getBoundingClientRect(); // close only on the backdrop
      const outside =
        e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      if (outside) dialog.close();
    });

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const text = note.value.trim();
      if (!text) return;
      send.disabled = true;
      status.textContent = T.sending;
      const body = [
        "[오류 신고] " + title.slice(0, 200),
        location.origin + location.pathname,
        quote && "틀린 부분: " + quote,
        "설명: " + text,
      ]
        .filter(Boolean)
        .join("\n\n")
        .slice(0, 2000);
      try {
        const res = await fetch(API + "/api/posts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title, body, website: form.elements.website.value }),
        });
        if (!res.ok) throw new Error(res.status);
        form.reset();
        quoteBox.hidden = note.hidden = label.hidden = send.hidden = true;
        status.textContent = T.thanks;
        cancel.focus();
      } catch (err) {
        status.textContent =
          err.message === "429"
            ? T.limit
            : T.fail;
        send.disabled = false;
      }
    });
  });
})();
