// 大螢幕不用滑鼠：Enter／空白鍵＝按畫面上的主要按鈕（建立場次、開始這一輪、再開一輪），Esc＝結束這一輪
addEventListener("keydown", (e) => {
  if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
  const visible = (el) => el && !el.disabled && el.offsetParent !== null;
  if (e.key === "Enter" || e.key === " ") {
    const btn = [...document.querySelectorAll(".quiz-btn--primary")].find(visible);
    if (btn) { e.preventDefault(); btn.click(); }
  } else if (e.key === "Escape") {
    const end = document.getElementById("hostEndBtn");
    if (end && !document.getElementById("hostStage").hidden) end.click();
  }
});
