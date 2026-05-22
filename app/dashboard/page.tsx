// app/dashboard/page.tsx
export default function DashboardPage() {
  return (
    <div>
      {/* Usamos text-gray-900 para el modo claro y dark:text-white para el oscuro */}
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Contenido del Dashboard</h1>
      <p className="text-gray-400">Aquí aparecerán tus estadísticas de mantenimiento.</p>
    </div>
  );
}