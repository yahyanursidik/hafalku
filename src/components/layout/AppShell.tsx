import { useEffect } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router";
import { appConfig } from "../../lib/env";
import { updatePageMetadata } from "../../lib/documentMetadata";
import { useCue } from "../../lib/audio";
import { Icon } from "../Icon";

const routes = [
  ["/", "home", "Beranda"],
  ["/surah", "book", "Surah"],
  ["/hijaiyah", "blocks", "Hijaiyah"],
  ["/bermain", "game", "Bermain"],
] as const;

function Guide({ clip }: { clip: string }) {
  const cue = useCue();
  return (
    <div className="voice-guide">
      <button type="button" className="guide-button" aria-pressed={!!cue.playing}
        onClick={() => cue.playing ? cue.stop() : cue.play("id/" + clip)}>
        <Icon name={cue.playing ? "pause" : "sound"} />{cue.playing ? "Hentikan" : "Panduan"}
      </button>
      {cue.error && <p role="alert">Suara belum terdengar. Ketuk Panduan lagi.</p>}
    </div>
  );
}

export function AppShell() {
  const { pathname, search } = useLocation();
  const guide = pathname === "/bermain" ? (new URLSearchParams(search).get("jenis") === "huruf" ? "tebak" : "gambar")
    : pathname === "/hijaiyah" ? "huruf" : pathname === "/surah" ? "surah" : pathname.startsWith("/surah/") ? "ayat" : "beranda";

  useEffect(() => {
    updatePageMetadata(pathname);
    document.documentElement.scrollTop = 0;
    document.querySelector<HTMLElement>("main")?.focus({ preventScroll: true });
  }, [pathname]);

  return (
    <>
      <header className="site-header">
        <div className="wrap masthead">
          <Link className="brand" to="/" aria-label={appConfig.name + ", beranda"}>
            <img src="/brand/navbar.png" width="1324" height="290" alt={appConfig.name} />
          </Link>
          <nav aria-label="Navigasi utama" className="main-nav">
            {routes.map(([path, icon, title]) => (
              <NavLink key={path} to={path} end={path === "/"}>
                <Icon name={icon} />{title}
              </NavLink>
            ))}
          </nav>
          <Guide key={pathname + search} clip={guide} />
        </div>
      </header>
      <Outlet />
      <footer className="wrap signature">
        <img src="/brand/yahya-nursidik.svg" width="86" height="38" alt="Logo Yahya Nursidik" />
      </footer>
    </>
  );
}
