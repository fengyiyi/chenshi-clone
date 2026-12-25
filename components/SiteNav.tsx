export default function SiteNav() {
  return (
    <header className="nav" role="banner">
      <a href="/" className="nav__brand" aria-label="回到首页">
        <span className="nav__brand-dot" aria-hidden="true"></span>CSLawyer
      </a>
      <nav className="nav__links" aria-label="导航">
        <a href="/#writing">Writing</a>
        <span className="sep">/</span>
        <a href="/#about">About</a>
        <span className="sep">/</span>
        <a href="/#contact">Contact</a>
      </nav>
    </header>
  );
}