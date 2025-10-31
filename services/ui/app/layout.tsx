import "../styles/globals.css";

export const metadata = {
  title: "Ripple Dashboard",
  description: "Real-time social media intelligence",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen text-slate-900">
        <div className="mx-auto max-w-7xl p-6">
          {children}
        </div>
      </body>
    </html>
  );
}


