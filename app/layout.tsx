// app/layout.tsx
import { ToastProvider } from '@/components/ui/ToastContext';
import './globals.css'; // <--- ESTA LÍNEA ES LA MAGIA QUE CARGA TAILWIND

export const metadata = {
  title: 'Beaver Maintenance',
  description: 'Sistema de mantenimiento',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <body className="antialiased bg-gray-50 dark:bg-[#0f1115]">
        <ToastProvider>
          {children}
        </ToastProvider>
        
      </body>
    </html>
  );
}