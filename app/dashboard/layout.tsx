import Header from "../../components/Header";
import Sidebar from "../../components/Sidebar"; // <-- PASO 1: Importar el nuevo Sidebar
import 'leaflet/dist/leaflet.css';


export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex h-screen bg-gray-50 dark:bg-[#0f1115] transition-colors duration-300">
      
      {/* PASO 2: Agregar el componente aquí */}
      <Sidebar />

      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        <main className="flex-1 overflow-auto p-6">
          {children}
        </main>
      </div>
    </div>
  );
}