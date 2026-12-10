import "./globals.css";\nimport "./theme.css";

export const metadata = {
    title: "صلاتك | مواقيت الصلاة",
    description: "مواقيت الصلاة في المغرب حسب وزارة الأوقاف والشؤون الإسلامية.",
    applicationName: "صلاتك"
};

export const viewport = {
    width: "device-width",
    initialScale: 1,
    themeColor: "#090909"
};

export default function RootLayout({ children }) {
    return (
        <html lang="ar" dir="rtl">
            <body>{children}</body>
        </html>
    );
}
