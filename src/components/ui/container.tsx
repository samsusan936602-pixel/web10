import type { ComponentPropsWithoutRef, ElementType, ReactNode } from "react";

export type ContainerProps<T extends ElementType = "div"> = {
  as?: T;
  children: ReactNode;
  className?: string;
} & Omit<ComponentPropsWithoutRef<T>, "as" | "children" | "className">;

export function Container<T extends ElementType = "div">({
  as,
  children,
  className = "",
  ...props
}: ContainerProps<T>) {
  const Tag = as ?? "div";

  return (
    <Tag className={"container " + className} {...props}>
      {children}
    </Tag>
  );
}
