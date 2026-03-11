import Providers from "./Providers";
import "./globals.css";

export const metadata = {
  title: "CRUD Usuários",
  description: "Sistema de gerenciamento de usuários",
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
