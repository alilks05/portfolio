import "./globals.css";
import type { Metadata } from "next";
import PortfolioHeader from "../components/PortfolioHeader";
import "./portfolio.css";

export const metadata: Metadata = {
  title: "Ali Lakhani – Portfolio",
  description:
    "Portfolio of Ali Lakhani – hardware, software, data, and embedded systems projects.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <div className="page">
          <PortfolioHeader />
          {children}
        </div>
      </body>
    </html>
  );
}
