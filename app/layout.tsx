import type { Metadata } from "next";
import { Lexend } from "next/font/google";
import "./globals.css";

const lexend = Lexend({
    variable: "--font-lexend",
    subsets: ["latin"],
    weight: ["100", "200", "300", "400", "500", "600", "700", "800", "900"],
});

export const metadata: Metadata = {
    title: "Sistem Pelaporan Pengecekan Peralatan Kerja - PT TPS",
    description: "Sistem digital pelaporan kondisi peralatan kerja PT Terminal Petikemas Surabaya. Modern, cepat, dan user-friendly untuk pegawai lapangan.",
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html
            lang="en"
            className={`${lexend.variable} h-full antialiased`}
        >
            <body className="min-h-full flex flex-col font-sans">{children}</body>
        </html>
    );
}
