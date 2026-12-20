import "./globals.css";
import "@fontsource/sora/400.css";
import "@fontsource/sora/600.css";
import "@fontsource/sora/700.css";
import "@fontsource/sora/800.css";
import Header from "@/components/Header";
import PiedDePage from "@/components/PiedDePage";
import { AuthProvider } from "@/context/AuthContext";
import { ThemeProvider } from "@/context/ThemeContext";
import { ReservationsProvider } from "@/context/ReservationsContext";
import { ParametresProvider } from "@/context/ParametresContext";
import { GoogleOAuthProvider } from "@react-oauth/google";

export const metadata = {
  metadataBase: new URL('https://kollecta-web-teal.vercel.app'),
  title: {
    default: "Dieulo — Dons et ventes solidaires au Sénégal",
    template: "%s",
  },
  description: "Trouvez un don près de chez vous ou videz vos affaires en les vendant. Dieulo connecte les Sénégalais autour du partage de nourriture, de matériel et d'objets.",
  keywords: ["dons Sénégal", "ventes Sénégal", "solidarité Dakar", "don nourriture", "entraide sénégalaise", "Dieulo"],
  authors: [{ name: "Dieulo" }],
  openGraph: {
    title: "Dieulo — Dons et ventes solidaires au Sénégal",
    description: "Trouvez un don près de chez vous ou videz vos affaires en les vendant.",
    url: "https://kollecta-web-teal.vercel.app",
    siteName: "Dieulo",
    locale: "fr_SN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Dieulo — Dons et ventes solidaires au Sénégal",
    description: "Trouvez un don près de chez vous ou videz vos affaires en les vendant.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="fr">
      <body className="antialiased">
        <GoogleOAuthProvider clientId="683213095101-nml5nlgedrhufdh7hqeiasepl0o01qdp.apps.googleusercontent.com">
          <ThemeProvider>
            <AuthProvider>
              <ParametresProvider>
              <ReservationsProvider>
                <Header />
                {children}
                <PiedDePage />
              </ReservationsProvider>
              </ParametresProvider>
            </AuthProvider>
          </ThemeProvider>
        </GoogleOAuthProvider>
      </body>
    </html>
  );
}
