onload = () => {
  const c = setTimeout(() => {
    document.querySelector(".not-loaded").classList.remove("not-loaded");
    clearTimeout(c);
  }, 1000);

  // Transition to memories section
  setTimeout(() => {
    document.body.classList.add("fade-out");
    setTimeout(() => {
      window.location.href = "memo/index.html";
    }, 2000);
  }, 6000); // Wait 6 seconds before fading out
};