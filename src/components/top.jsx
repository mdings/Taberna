function Top({ site, inspect }) {
  const label = site?.fields?.backToTopLabel;
  if (!label) return null;
  return (
    <div className="totop">
      <a
        className="totop__link"
        data-totop
        href="#top"
        {...inspect?.(site, "backToTopLabel")}
        onClick={(event) => {
          event.preventDefault();
          window.scrollTo({ top: 0, left: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
          document.getElementById("top")?.focus({ preventScroll: true });
        }}
      >
        <span aria-hidden="true">↑ </span>{label}
      </a>
    </div>
  );
}

export default Top;
