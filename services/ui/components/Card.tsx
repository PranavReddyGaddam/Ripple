import { ReactNode } from "react";

type CardProps = {
  title?: string;
  action?: ReactNode;
  className?: string;
  children: ReactNode;
};

export default function Card({ title, action, className, children }: CardProps) {
  return (
    <div className={`glass p-4 ${className ?? ""}`}>
      {(title || action) && (
        <div className="mb-3 flex items-center justify-between">
          {title && <h3 className="text-sm font-medium text-slate-700">{title}</h3>}
          {action}
        </div>
      )}
      {children}
    </div>
  );
}

 


