import * as React from "react";
import { cn } from "../../lib/utils";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "outline";
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", ...props }, ref) => {
    // Define base styles for each variant
    const variantStyles =
      variant === "outline"
        ? "border border-gray-300 bg-white text-gray-700 hover:bg-gray-100"
        : "bg-emerald-600 text-white hover:bg-emerald-700";

    return (
      <button
        ref={ref}
        className={cn(
          "px-4 py-2 rounded-lg font-medium transition-all focus:outline-none focus:ring-2 focus:ring-emerald-500",
          variantStyles,
          className
        )}
        {...props}
      />
    );
  }
);

Button.displayName = "Button";
