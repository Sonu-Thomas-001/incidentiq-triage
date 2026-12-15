import { Slot } from "@radix-ui/react-slot";
import * as Dialog from "@radix-ui/react-dialog";
import { cva, type VariantProps } from "class-variance-authority";
import { type ReactNode, useState } from "react";
import * as React from "react";
import { cn } from "@/lib/utils";

export function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("rounded-2xl border border-[#e4ebe8] bg-white shadow-[0_2px_8px_rgba(24,43,39,0.035)]", className)} {...props} />;
}
export function CardHeader({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("flex items-start justify-between gap-3 px-5 pt-5", className)} {...props} />;
}
export function CardTitle({ className, ...props }: React.HTMLAttributes<HTMLHeadingElement>) {
  return <h2 className={cn("text-sm font-semibold tracking-[-0.01em] text-[#23312e]", className)} {...props} />;
}
export function CardContent({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("px-5 pb-5 pt-3", className)} {...props} />;
}

export function Badge({
  tone = "slate",
  className,
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & { tone?: "slate" | "sky" | "teal" | "violet" | "amber" | "rose" | "green" }) {
  const tones = {
    slate: "bg-[#f0f3f2] text-[#596764] before:bg-[#84918e]",
    sky: "bg-[#eaf2ff] text-[#345b99] before:bg-[#5885d6]",
    teal: "bg-[#e5f7f1] text-[#16775f] before:bg-[#20a47f]",
    violet: "bg-[#f1edff] text-[#6751a3] before:bg-[#8c71d5]",
    amber: "bg-[#fff4df] text-[#94620d] before:bg-[#d99a25]",
    rose: "bg-[#ffeded] text-[#a94848] before:bg-[#d56a6a]",
    green: "bg-[#e6f5eb] text-[#287346] before:bg-[#4b9e68]",
  };
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-[11px] font-semibold leading-none tracking-[0.01em] before:h-1.5 before:w-1.5 before:shrink-0 before:rounded-full", tones[tone], className)} {...props} />
  );
}

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => (
    <input
      ref={ref}
      className={cn("h-10 w-full rounded-xl border border-[#dce5e1] bg-white px-3 text-sm text-[#20302c] shadow-[0_1px_2px_rgba(20,40,35,0.025)] transition placeholder:text-[#97a4a0] focus:border-[#20a47f] focus:outline-none focus:ring-4 focus:ring-[#20a47f]/10 disabled:cursor-not-allowed disabled:bg-[#f5f7f6] disabled:text-[#84918e]", className)}
      {...props}
    />
  ),
);
Input.displayName = "Input";

export const Textarea = React.forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(
  ({ className, ...props }, ref) => (
    <textarea
      ref={ref}
      className={cn("min-h-24 w-full rounded-xl border border-[#dce5e1] bg-white px-3 py-2 text-sm text-[#20302c] shadow-[0_1px_2px_rgba(20,40,35,0.025)] transition placeholder:text-[#97a4a0] focus:border-[#20a47f] focus:outline-none focus:ring-4 focus:ring-[#20a47f]/10 disabled:cursor-not-allowed disabled:bg-[#f5f7f6]", className)}
      {...props}
    />
  ),
);
Textarea.displayName = "Textarea";

export const Select = React.forwardRef<HTMLSelectElement, React.SelectHTMLAttributes<HTMLSelectElement>>(
  ({ className, ...props }, ref) => (
    <select
      ref={ref}
      className={cn("h-10 w-full rounded-xl border border-[#dce5e1] bg-white px-3 text-sm text-[#20302c] shadow-[0_1px_2px_rgba(20,40,35,0.025)] transition focus:border-[#20a47f] focus:outline-none focus:ring-4 focus:ring-[#20a47f]/10 disabled:cursor-not-allowed disabled:bg-[#f5f7f6]", className)}
      {...props}
    />
  ),
);
Select.displayName = "Select";

export function Field({
  label,
  htmlFor,
  error,
  hint,
  children,
}: {
  label: string;
  htmlFor: string;
  error?: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={htmlFor} className="text-xs font-semibold tracking-wide text-[#53625e]">
        {label}
      </label>
      {children}
      {hint && !error && <p className="text-xs text-slate-500">{hint}</p>}
      {error && (
        <p role="alert"         className="text-xs font-medium text-rose-600">
          {error}
        </p>
      )}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden className={cn("animate-pulse rounded-xl bg-slate-100", className)} />;
}


const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 rounded-xl text-sm font-semibold transition duration-150 disabled:pointer-events-none disabled:opacity-50 cursor-pointer",
  {
    variants: {
      variant: {
        default: "bg-[#173b34] text-white shadow-[0_3px_8px_rgba(23,59,52,0.16)] hover:bg-[#205247] active:translate-y-px",
        secondary: "bg-[#e6f6f0] text-[#176b55] hover:bg-[#d7f0e7]",
        outline: "border border-[#d8e2de] bg-white text-[#2c4540] shadow-[0_1px_2px_rgba(20,40,35,0.03)] hover:border-[#b8c9c2] hover:bg-[#f7faf8]",
        ghost: "text-[#5d6c68] hover:bg-[#edf3f0] hover:text-[#203a34]",
        danger: "border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100",
      },
      size: { default: "h-10 px-4", sm: "h-8 px-3 text-xs", icon: "h-9 w-9" },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild, type = "button", ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return <Comp ref={ref} type={asChild ? undefined : type} className={cn(buttonVariants({ variant, size }), className)} {...props} />;
  },
);
Button.displayName = "Button";


export function ConfirmDialog({
  trigger,
  title,
  description,
  confirmLabel = "Confirm",
  onConfirm,
  disabled,
  tone = "default",
  children,
}: {
  trigger: ReactNode;
  title: string;
  description: string;
  confirmLabel?: string;
  onConfirm: () => void | Promise<void>;
  disabled?: boolean;
  tone?: "default" | "danger";
  children?: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild disabled={disabled}>
        {trigger}
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-[#12201d]/45 backdrop-blur-sm" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-[92vw] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-[#e4ebe8] bg-white p-6 shadow-[0_24px_80px_rgba(12,30,25,0.24)]">
          <Dialog.Title className="text-base font-semibold tracking-tight text-[#172321]">{title}</Dialog.Title>
          <Dialog.Description className="mt-1 text-sm text-slate-600">{description}</Dialog.Description>
          {children && <div className="mt-3">{children}</div>}
          <div className="mt-5 flex justify-end gap-2">
            <Dialog.Close asChild>
              <Button variant="outline">Cancel</Button>
            </Dialog.Close>
            <Button
              variant={tone === "danger" ? "danger" : "default"}
              onClick={async () => {
                await onConfirm();
                setOpen(false);
              }}
            >
              {confirmLabel}
            </Button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
