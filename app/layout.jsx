import "./globals.css";

export const metadata = { title: "Corbu's Garden", description: "A Windows 98 Build-a-Bot wizard: Corbu the cat walks into a garden to meet Socrates, Confucius or the Creature." };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
