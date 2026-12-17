import Link from "next/link";
import "./style.css";
export const metadata = { title: "Zen Money · Личный счёт" };
export default function Layout({ children }) {
  return (
    <html lang="ru">
      <body>
        <main>
          <nav>
            <Link href="/">
              <strong>◒ Zen Money</strong>
            </Link>
            <small>Личный счёт · BYN</small>
          </nav>
          {children}
        </main>
      </body>
    </html>
  );
}
