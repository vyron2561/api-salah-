import "./globals.css";

export const metadata = {
    title: "صلاتي | مواقيت الصلاة",
    description: "مواقيت الصلاة في المغرب حسب وزارة الأوقاف والشؤون الإسلامية.",
    applicationName: "صلاتي"
};

export const viewport = {
    width: "device-width",
    initialScale: 1,
    themeColor: "#101b17"
};

export default function RootLayout({ children }) {
    return (
        <html lang="ar" dir="rtl">
            <body>{children}</body>
        </html>
    );
}
