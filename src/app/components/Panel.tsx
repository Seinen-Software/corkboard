import classNames from "classnames"
import React from "react"

interface PanelProps {
    children: React.ReactNode
    className?: string
}

export function Panel(props: PanelProps) {
    return (
        <div className={
            classNames(
                'rounded-md p-5 bg-[whitesmoke] shadow-xl/30',
                props.className
            )
        }>
            {props.children}
        </div>
    )
}