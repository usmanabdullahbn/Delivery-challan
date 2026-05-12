import { NavLink, useLocation } from "react-router-dom";

const nav = [
  { to: "/dashboard", label: "Dashboard", icon: "⬛" },
  { to: "/challans", label: "Challans", icon: "📋" },
  { to: "/customers", label: "Customers", icon: "👤" },
  { to: "/vendors", label: "Vendors", icon: "🏭" },
  { to: "/purchases", label: "Purchases", icon: "🛒" },
  { to: "/products", label: "Products", icon: "📦" },
  { to: "/stock", label: "Stock", icon: "📊" },
];

export default function Layout({ children }) {
  const location = useLocation();

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Sidebar */}
      <aside className="w-56 bg-white border-r border-slate-200 flex flex-col fixed h-full z-10">
        {/* Logo */}
        <div className="px-4 py-5 border-b border-slate-100">
          <div className="font-display text-lg font-bold text-slate-900 leading-none">
            DC<span className="text-blue-600">Manager</span>
          </div>
          <div className="text-xs text-slate-400 mt-0.5 font-mono">Delivery Challan System</div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-1">
          {nav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `sidebar-link ${isActive ? "active" : ""}`
              }
            >
              <span className="text-base leading-none">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Footer */}
        <div className="px-4 py-3 border-t border-slate-100">
          <div className="text-xs text-slate-400 font-mono">v1.0.0</div>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 ml-56 min-h-screen">
        <div className="max-w-6xl mx-auto px-6 py-6">
          {children}
        </div>
      </main>
    </div>
  );
}
