import { cn } from "@/lib/utils";

export function Button({
  className,
  variant = "default",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "default" | "outline" | "ghost" | "destructive";
}) {
  return (
    <button
      className={cn(
        "inline-flex h-10 items-center justify-center rounded-md px-4 text-sm font-semibold transition disabled:pointer-events-none disabled:opacity-50",
        variant === "default" && "bg-emerald-700 text-white hover:bg-emerald-800",
        variant === "outline" && "border border-emerald-200 bg-white text-emerald-950 hover:bg-emerald-50",
        variant === "ghost" && "text-emerald-900 hover:bg-emerald-50",
        variant === "destructive" && "bg-red-600 text-white hover:bg-red-700",
        className,
      )}
      {...props}
    />
  );
}

export function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("rounded-lg border border-emerald-100 bg-white p-5 shadow-sm", className)} {...props} />;
}

export function Badge({ className, ...props }: React.HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      className={cn("inline-flex rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-800", className)}
      {...props}
    />
  );
}

export function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input className="h-10 rounded-md border border-emerald-200 px-3 text-sm outline-none focus:ring-2 focus:ring-emerald-500" {...props} />;
}

export function Select(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return <select className="h-10 rounded-md border border-emerald-200 px-3 text-sm outline-none focus:ring-2 focus:ring-emerald-500" {...props} />;
}

export function Alert({ children }: { children: React.ReactNode }) {
  return <div className="rounded-md border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900">{children}</div>;
}

export function Spinner() {
  return <span className="h-5 w-5 animate-spin rounded-full border-2 border-emerald-200 border-t-emerald-700" />;
}

export function CalendarBox({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <label className="grid gap-1 text-sm font-medium text-emerald-950">
      Fecha
      <Input type="date" value={value} onChange={(event) => onChange(event.target.value)} />
    </label>
  );
}

export function Pagination({
  page,
  totalPages,
  onPage,
}: {
  page: number;
  totalPages: number;
  onPage: (page: number) => void;
}) {
  return (
    <div className="flex items-center justify-end gap-2">
      <Button variant="outline" disabled={page === 1} onClick={() => onPage(page - 1)}>Anterior</Button>
      <span className="text-sm text-slate-600">Pagina {page} de {totalPages}</span>
      <Button variant="outline" disabled={page === totalPages} onClick={() => onPage(page + 1)}>Siguiente</Button>
    </div>
  );
}
