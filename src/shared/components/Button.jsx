"use client";

/**
 * Botão reutilizável com variantes de estilo.
 * @param {{ children: React.ReactNode, onClick?: () => void, disabled?: boolean, variant?: "primary" | "secondary" | "danger", type?: "button" | "submit" | "reset", className?: string }} props
 */
export default function Button({
  children,
  onClick,
  disabled = false,
  variant = "primary",
  type = "button",
  className = "",
}) {
  const base =
    "font-medium px-4 py-2 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 text-sm";

  const variants = {
    primary: "bg-blue-600 hover:bg-blue-700 text-white focus:ring-blue-500",
    secondary: "bg-gray-100 hover:bg-gray-200 text-gray-800 focus:ring-gray-400 border border-gray-300",
    danger: "bg-red-600 hover:bg-red-700 text-white focus:ring-red-500",
  };

  return (
    <button
      type={type}
      className={`${base} ${variants[variant]} disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
      onClick={onClick}
      disabled={disabled}
    >
      {children}
    </button>
  );
}
