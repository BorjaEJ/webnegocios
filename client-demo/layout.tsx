import type { Metadata } from "next";
import "./globals.css";
import "./showcase-redesign.css";
import "./film.css";
import "./live-theme.css";
import "./mobile-fix.css";
import "./overflow-fix.css";

export const metadata: Metadata = {
  title: "Estudio Motor | Electrónica del automóvil",
  description: "Diagnóstico y calibración electrónica del automóvil.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return <html lang="es"><body>{children}</body></html>;
}
