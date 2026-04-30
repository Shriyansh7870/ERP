"use client";

import { ComponentType, ReactNode } from "react";

export function Section({
  title,
  description,
  icon: Icon,
  children,
  className = "",
}: {
  title?: ReactNode;
  description?: ReactNode;
  icon?: ComponentType<{ className?: string }>;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`mb-4 ${className}`}>
      {title && (
        <div className="mb-3 border-b border-gray-200 pb-2">
          <h4 className="flex items-center gap-2 text-sm font-semibold text-gray-800">
            {Icon && <Icon className="h-4 w-4 text-gray-500" />}
            {title}
          </h4>
          {description && (
            <p className="mt-0.5 text-xs text-gray-500">{description}</p>
          )}
        </div>
      )}
      {children}
    </div>
  );
}

export function FieldRow({
  children,
  cols = 2,
  className = "",
}: {
  children: ReactNode;
  cols?: 1 | 2 | 3 | 4;
  className?: string;
}) {
  const map: Record<number, string> = {
    1: "grid-cols-1",
    2: "grid-cols-1 md:grid-cols-2",
    3: "grid-cols-1 md:grid-cols-3",
    4: "grid-cols-1 md:grid-cols-2 lg:grid-cols-4",
  };
  return <div className={`grid gap-x-4 ${map[cols]} ${className}`}>{children}</div>;
}

export default Section;
