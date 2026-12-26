import { Link } from "react-router-dom";
import { Button as PrimitiveButton } from "./shadcn/button.jsx";
export default function Button({
  to,
  variant = "primary",
  className = "",
  children,
  ...props
}) {
  const mappedVariant = variant === "primary" ? "default" : variant;
  return to ? (
    <PrimitiveButton asChild variant={mappedVariant} className={className}>
      <Link to={to} {...props}>
        {children}
      </Link>
    </PrimitiveButton>
  ) : (
    <PrimitiveButton variant={mappedVariant} className={className} {...props}>
      {children}
    </PrimitiveButton>
  );
}
