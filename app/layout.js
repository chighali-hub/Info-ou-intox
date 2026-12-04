import "./globals.css";

export const metadata = {
  title: "Info ou Intox ? — Le Dossier d'enquête",
  description:
    "Module d'estimation de la fiabilité d'une information : indices relevés par une IA, verdict rendu par une méthode mathématique explicable. Nuit de l'Info 2026 · Défi A2TS.",
};

export const viewport = {
  themeColor: "#061218",
};

/** Mise en page minimale de l'application de démonstration. */
export default function RootLayout({ children }) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
