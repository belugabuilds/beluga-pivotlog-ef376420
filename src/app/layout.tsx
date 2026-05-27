import "./globals.css";
export const metadata = { title: "PivotLog", description: "A private, structured journal that helps struggling solopreneurs track their runway, reflect on what's working, and decide whether to pivot, persist, or exit." };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
