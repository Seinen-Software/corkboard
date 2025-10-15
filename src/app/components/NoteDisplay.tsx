'use client';
import React, { useRef, useState } from "react";
import classNames from "classnames";

import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { TextStyle } from "@tiptap/extension-text-style";
import Color from "@tiptap/extension-color";
import FontFamily from "@tiptap/extension-font-family";
import Link from "@tiptap/extension-link";
import Image from "@tiptap/extension-image";

import { useDrag } from "@/lib/useDrag";
import { Vector } from "@/lib/Vector";
import { Note } from "@/lib/Note";

const NOTE_MIN_WIDTH = 400

interface NoteDisplayProps {
    value: Note;
    onChange: (note: Partial<Note>) => unknown;
    onDelete: () => unknown;
}

const FONTS = [
    { label: "Sistema", value: "" },
    { label: "Caveat", value: "'Caveat', cursive" },
    { label: "Caveat Brush", value: "'Caveat Brush', cursive" },
    { label: "Great Vibes", value: "'Great Vibes', cursive" },
    { label: "Mansalva", value: "'Mansalva', cursive" },
    { label: "Niconne", value: "'Niconne', cursive" },
    { label: "Schoolbell", value: "'Schoolbell', cursive" },
    { label: "Shadows Into Light Two", value: "'Shadows Into Light Two', cursive" },
    { label: "Walter Turncoat", value: "'Walter Turncoat', cursive" },
] as const;

const SIZES = ["12px", "14px", "16px", "18px", "24px", "32px"] as const;

export function NoteDisplay(props: NoteDisplayProps) {
    const [font, setFont] = useState<string>("");
    const [size, setSize] = useState<string>("16px");
    const [color, setColor] = useState<string>("#111111");
    const [editing, setEditing] = useState(false)

    const editor = useEditor({
        extensions: [
            StarterKit.configure({
                heading: { levels: [1, 2, 3, 4, 5, 6] },
                trailingNode: false
            }),
            TextStyle,
            Color,
            FontFamily,
            Link.configure({ autolink: true, linkOnPaste: true, openOnClick: false }),
            Image,
        ],
        immediatelyRender: false,
        editable: editing,
        content: props.value.body,
        onUpdate: ({ editor }) => {
            props.onChange({ body: editor.getHTML() });
        },
    }, [editing]);

    const curPosition = useRef(new Vector(props.value.position.x, props.value.position.y));
    const tempPosition = useRef<Vector>(undefined);

    const resizingHandleOnMouseDown = useDrag({
        onDelta(deltaX) {
            const newWidth = NOTE_MIN_WIDTH + deltaX;
            if (newWidth >= NOTE_MIN_WIDTH) props.onChange({ width: newWidth });
        }
    });

    const positioningHandleOnMouseDown = useDrag({
        onDelta(deltaX, deltaY) {
            const newPosition = curPosition.current.plus(new Vector(deltaX, deltaY));
            props.onChange({ position: newPosition });
            tempPosition.current = newPosition;
        },
        onDragEnd() {
            if (tempPosition.current) curPosition.current = tempPosition.current;
        }
    });

    const disabled = !editor;

    return (
        <div
            className={
                classNames(
                    'relative bg-[white] rounded overflow-hidden shadow-xl/30 flex flex-col',
                    !editing && 'cursor-edit'
                )
            }
            style={{ width: props.value.width }}
            onClick={() => !editing && setEditing(true)}
        >
            {editing && renderTopBar()}

            <div>
                {editing && renderToolbar()}

                <div className='p-2'>
                    {editing && (<EditorContent editor={editor} />)}
                    {!editing && (
                        <div
                            className="notes-display-viewer"
                            dangerouslySetInnerHTML={{ __html: props.value.body }}
                        >
                        </div>
                    )}
                </div>
            </div>

            {editing && renderFooter()}
        </div >
    );

    function renderTopBar() {
        return <div
            className='relative flex justify-center text-gray cursor-grab bg-[whitesmoke]'
            onMouseDown={positioningHandleOnMouseDown}
        >
            <span className="material-symbols-outlined">drag_handle</span>
            <span
                className="material-symbols-outlined absolute right-1 cursor-pointer"
                onClick={props.onDelete}
            >
                close
            </span>
        </div>;
    }

    function renderFooter() {
        return <div className='flex border-t border-[whitesmoke]'>
            <Button onClick={onSave}>
                Guardar
            </Button>

            <span className="flex-grow" />

            <div
                className='w-8 h-8 flex justify-center items-center bg-[whitesmoke] cursor-grab'
                onMouseDown={resizingHandleOnMouseDown}
            >
                <span className="material-symbols-outlined">arrows_outward</span>
            </div>
        </div>;
    }

    function renderToolbar() {
        return <div className='p-2 flex flex-wrap gap-2 border-b border-[white] shadow-xs'>
            <select
                aria-label="Formato"
                defaultValue="paragraph"
                onChange={onHeadingChange}
                disabled={disabled}
            >
                <option value="paragraph">Normal</option>
                <option value="1">H1</option>
                <option value="2">H2</option>
                <option value="3">H3</option>
                <option value="4">H4</option>
                <option value="5">H5</option>
                <option value="6">H6</option>
            </select>

            <select
                aria-label="Fuente"
                value={font}
                onChange={onFontChange}
                disabled={disabled}
            >
                {FONTS.map(f => (
                    <option key={f.label} value={f.value} style={{ fontFamily: f.value || "inherit" }}>
                        {f.label}
                    </option>
                ))}
            </select>

            <select
                aria-label="Tamaño"
                value={size}
                onChange={onSizeChange}
                disabled={disabled}
            >
                {SIZES.map(s => (
                    <option key={s} value={s}>
                        {s}
                    </option>
                ))}
            </select>

            <input
                aria-label="Color"
                type="color"
                value={color}
                onChange={onColorChange}
                disabled={disabled} />

            <button
                onClick={onAddLink}
                disabled={disabled}
                title="Insertar/editar link"
            >
                Link
            </button>

            <button
                onClick={onRemoveLink}
                disabled={disabled}
                title="Quitar link"
            >
                Unlink
            </button>

            <button
                onClick={onAddImageUrl}
                disabled={disabled}
                title="Insertar imagen por URL"
            >
                Img URL
            </button>

            <label>
                <span>Img file</span>
                <input type="file" accept="image/*" onChange={onImageFileChange} disabled={disabled} />
            </label>
        </div>;
    }

    function onSave() {
        setEditing(false)
    }

    function onHeadingChange(e: React.ChangeEvent<HTMLSelectElement>) {
        if (!editor) return;

        const v = e.target.value;
        const chain = editor.chain().focus();

        if (v === "paragraph") {
            chain.setParagraph().run()
        } else {
            chain.toggleHeading({ level: Number(v) as 1 | 2 | 3 | 4 | 5 | 6 }).run();
        }
    }

    function onFontChange(e: React.ChangeEvent<HTMLSelectElement>) {
        if (!editor) return;

        const v = e.target.value;

        setFont(v);

        if (v) {
            editor.chain().focus().setFontFamily(v).run()
        } else {
            editor.chain().focus().unsetFontFamily().run();
        }
    }

    function onSizeChange(e: React.ChangeEvent<HTMLSelectElement>) {
        if (!editor) return;
        const v = e.target.value;
        setSize(v);
        editor.chain().focus().updateAttributes("textStyle", { fontSize: v }).run();
    }

    function onColorChange(e: React.ChangeEvent<HTMLInputElement>) {
        if (!editor) return;
        const v = e.target.value;
        setColor(v);
        editor.chain().focus().setColor(v).run();
    }

    function onAddLink() {
        if (!editor) return;
        const prev = (editor.getAttributes("link")?.href as string | undefined) ?? "https://";
        const url = window.prompt("URL del enlace:", prev);
        if (url === null) return;
        if (url === "") {
            editor.chain().focus().unsetLink().run()
        } else {
            editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
        }
    }

    function onRemoveLink() {
        editor?.chain().focus().unsetLink().run();
    }

    function onAddImageUrl() {
        if (!editor) return;
        const src = window.prompt("URL de la imagen (https://…):", "");
        if (!src) return;
        editor.chain().focus().setImage({ src }).run();
    }

    function onImageFileChange(e: React.ChangeEvent<HTMLInputElement>) {
        if (!editor) return;
        const file = e.target.files?.[0];
        if (!file) return;
        const objectUrl = URL.createObjectURL(file);
        editor.chain().focus().setImage({ src: objectUrl, alt: file.name }).run();
        e.target.value = "";
    }
}

interface ButtonProps {
    children: React.ReactNode
    onClick: () => unknown
}

function Button(props: ButtonProps) {
    return (
        <div className='px-2 py-2 bg-[whitesmoke] text-[grey] cursor-pointer' onClick={props.onClick}>
            {props.children}
        </div>
    )
}