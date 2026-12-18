// Heart under each post. No login: the browser keeps a random id, and the
// server (ask-worker, /api/likes) counts one like per id and post.
// If the server can't be reached, no heart is shown.
(function () {
  const API = document.currentScript.dataset.api.replace(/\/+$/, "") + "/api/likes";
  // The English version shares its count with the Korean post.
  const path = location.pathname.replace(/^\/en\//, "/");
  const T = document.documentElement.lang === "en"
    ? { label: "Like", thanks: "Thank you!", ask: "If you liked this, leave a heart" }
    : { label: "좋아요", thanks: "감사합니다!", ask: "마음에 들었다면 공감을 눌러주세요" };
  const LIKED = "liked:" + path;

  function visitorId() {
    let id = localStorage.getItem("visitor-id");
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem("visitor-id", id);
    }
    return id;
  }

  async function call(url, options) {
    const res = await fetch(url, options);
    if (!res.ok) throw new Error(res.status);
    return (await res.json()).count;
  }

  document.addEventListener("DOMContentLoaded", async () => {
    const content = document.querySelector("article .content");
    if (!content) return;
    let count, liked;
    try {
      visitorId(); // throws when storage is blocked: then a like can't be remembered
      liked = localStorage.getItem(LIKED) === "1";
      count = await call(API + "?path=" + encodeURIComponent(path));
    } catch (err) {
      return;
    }

    content.insertAdjacentHTML(
      "afterend",
      `<p class="like-line"><button type="button" class="like" aria-label="${T.label}">
         <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12.2 20.6C7.9 17.4 3 13.6 2.7 8.9 2.5 5.6 4.9 3.4 7.5 3.5c2 .1 3.600 1.300 4.600 3.200 1-2 2.800-3.300 4.900-3.200 2.700.1 4.600 2.500 4.300 5.500-.5 4.600-5 8.200-9.100 11.600Z"/></svg>
         <span class="like-count"></span>
         <span class="like-text"></span>
       </button></p>`
    );
    const button = document.querySelector(".like");
    const number = button.querySelector(".like-count");
    const text = button.querySelector(".like-text");
    function render() {
      button.setAttribute("aria-pressed", liked);
      number.textContent = count > 0 ? count : "";
      text.textContent = liked ? T.thanks : T.ask;
    }
    render();

    let busy = false;
    button.addEventListener("click", async () => {
      if (busy) return;
      busy = true;
      const before = { count, liked };
      liked = !liked;
      count = Math.max(0, count + (liked ? 1 : -1));
      render();
      try {
        count = await call(API, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ path, visitor: visitorId(), liked }),
        });
        if (liked) localStorage.setItem(LIKED, "1");
        else localStorage.removeItem(LIKED);
      } catch (err) {
        ({ count, liked } = before); // not saved: put it back
      }
      render();
      busy = false;
    });
  });
})();
