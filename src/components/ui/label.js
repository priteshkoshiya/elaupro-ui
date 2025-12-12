import * as React from "react"
import { cn } from "../../lib/utils"

const Label = React.forwardRef(({ className, ...props }, ref) => {
  return React.createElement("label", {
    ref: ref,
    className: cn(
      "tw-text-sm tw-font-medium tw-leading-none tw-peer-disabled:tw-cursor-not-allowed tw-peer-disabled:tw-opacity-70",
      className
    ),
    ...props,
  })
})
Label.displayName = "Label"

export { Label }

