import * as React from "react";
import { cva } from "class-variance-authority";
import { cn } from "../../lib/utils";

const buttonVariants = cva(
    "tw-inline-flex tw-items-center tw-justify-center tw-whitespace-nowrap tw-rounded-md tw-text-sm tw-font-medium tw-ring-offset-background tw-transition-colors focus-visible:tw-outline-none focus-visible:tw-ring-2 focus-visible:tw-ring-ring focus-visible:tw-ring-offset-2 disabled:tw-pointer-events-none disabled:tw-opacity-50",
    {
        variants: {
            variant: {
                default: "tw-bg-primary tw-text-primary-foreground hover:tw-bg-primary/90",
                destructive:
                    "tw-bg-destructive tw-text-destructive-foreground hover:tw-bg-destructive/90",
                outline:
                    "tw-border tw-border-input tw-bg-background hover:tw-bg-accent hover:tw-text-accent-foreground",
                secondary:
                    "tw-bg-secondary tw-text-secondary-foreground hover:tw-bg-secondary/80",
                ghost: "hover:tw-bg-accent hover:tw-text-accent-foreground",
                link: "tw-text-primary tw-underline-offset-4 hover:tw-underline",
                skyBlue: "tw-bg-sky-500 tw-text-white hover:tw-bg-sky-600 tw-rounded-lg tw-py-6 tw-text-[1.125rem] tw-font-bold",
            },
            size: {
                default: "tw-h-10 tw-px-4 tw-py-2",
                sm: "tw-h-9 tw-rounded-md tw-px-3",
                lg: "tw-h-11 tw-rounded-md tw-px-8",
                icon: "tw-h-10 tw-w-10",
            },
        },
        defaultVariants: {
            variant: "default",
            size: "default",
        },
    }
);

const Button = React.forwardRef(
    ({ className, variant, size, ...props }, ref) => {
        return React.createElement(
            "button",
            {
                className: cn(buttonVariants({ variant, size, className })),
                ref: ref,
                ...props,
            }
        );
    }
);
Button.displayName = "Button";

export { Button, buttonVariants }

