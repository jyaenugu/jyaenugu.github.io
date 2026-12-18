// Series titles have a highlighter mark per <span>. When a title wraps, split it
// into one span per line, so each line gets its own stroke instead of one big block.
(function () {
  const titles = [...document.querySelectorAll(".study-title")].map((link) => ({
    link,
    words: link.textContent.trim().split(/\s+/),
  }));

  function spans(link, texts) {
    link.replaceChildren(
      ...texts.flatMap((text, i) => {
        const span = document.createElement("span");
        span.textContent = text;
        return i ? [" ", span] : [span];
      })
    );
  }

  function split() {
    for (const { link, words } of titles) {
      spans(link, [words.join(" ")]);
      const text = link.firstChild.firstChild;
      const range = document.createRange();
      const lines = [];
      let start = 0;
      let top = null;
      for (const word of words) {
        range.setStart(text, start);
        range.setEnd(text, start + word.length);
        const y = range.getBoundingClientRect().top;
        if (top === null || y - top > 5) lines.push([]);
        top = y;
        lines.at(-1).push(word);
        start += word.length + 1;
      }
      if (lines.length > 1) spans(link, lines.map((line) => line.join(" ")));
    }
  }

  split();
  document.fonts.ready.then(split);
  let width = window.innerWidth;
  window.addEventListener("resize", () => {
    if (window.innerWidth === width) return; // phones fire this while scrolling
    width = window.innerWidth;
    split();
  });
})();
