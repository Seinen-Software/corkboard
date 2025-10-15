'use client';
import { Vector } from "@/lib/Vector";
import { useRef, useEffect, MouseEvent } from "react";

export function useDrag(p: {
    onDelta: (x: number, y: number) => unknown;
    onDragEnd?: () => unknown;
}) {
    const dragging = useRef<boolean>(false);
    const dragStart = useRef<Vector>(undefined);

    useEffect(() => {
        document.body.addEventListener('mouseup', onDocMouseUp);
        return () => document.body.removeEventListener('mouseup', onDocMouseUp);
    }, []);

    useEffect(() => {
        document.body.addEventListener('mousemove', onDocMouseMove);
        return () => document.body.removeEventListener('mousemove', onDocMouseMove);
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return onTargetMouseDown;

    function onTargetMouseDown(ev: MouseEvent) {
        dragStart.current = new Vector(ev.clientX, ev.clientY);
        dragging.current = true;
        document.body.classList.add('cursor-grabbing');
        p.onDragEnd?.();
    }

    function onDocMouseUp() {
        dragStart.current = undefined;
        dragging.current = false;
        document.body.classList.remove('cursor-grabbing');
    }

    function onDocMouseMove(ev: globalThis.MouseEvent) {
        if (!dragging.current) return;
        if (dragStart.current === undefined) return;
        const deltaX = ev.clientX - dragStart.current.x;
        const deltaY = ev.clientY - dragStart.current.y;
        p.onDelta(deltaX, deltaY);
    }
}
