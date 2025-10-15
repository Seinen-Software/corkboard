'use client'
import React, { useEffect, useState } from "react"
import { Vector } from "@/lib/Vector"
import { NoteDisplay } from "./components/NoteDisplay"
import { CorkBoard } from "../lib/Corkboard"
import { Note } from "@/lib/Note"

import "./styles.css"

import CorkBoardRepo from "@/lib/CorkBoardRepo"
import { Auth } from "@/lib/auth/Auth"
import { useAuth } from "@/lib/auth/useAuth"

const NOTE_MIN_WIDTH = 400

export default function Corcho() {
    const { askForUserSignIn, signInModal } = useAuth()
    const [corkBoard, setCorkBoard] = useState<CorkBoard>({ notes: [] })

    useEffect(() => { getCorkBoard() }, [])

    async function getCorkBoard() {
        const corkBoard = await new CorkBoardRepo().getCorkBoard()
        setCorkBoard(corkBoard)
    }

    return (
        <>
            {signInModal}

            <div
                className='w-screen h-screen relative p-10'
                style={{ backgroundImage: 'url(/corkboard/corcho.jpg)' }}
            >
                {corkBoard.notes.map((note, index) => {
                    return (
                        <div
                            key={index}
                            className='absolute'
                            style={{
                                left: `calc(50% + ${note.position.x}px)`,
                                top: `calc(50% + ${note.position.y}px)`,
                                transform: "translateX(-50%)"
                            }}
                        >
                            <NoteDisplay
                                value={note}
                                onChange={newNote => updateNote(index, newNote)}
                                onDelete={() => deleteNote(index)}
                            />
                        </div>
                    )
                })}

                <div className='flex gap-3 absolute bottom-10 right-10 '>
                    <Button onClick={onSave}>
                        Guardar cambios
                    </Button>

                    <Button onClick={addNote}>
                        Agregar Nota
                    </Button>
                </div>
            </div>
        </>
    )

    async function onSave() {
        const currentUser = await Auth.instance.getCurrentUser()
        if (!currentUser) await askForUserSignIn()
        await CorkBoardRepo.instance.putCorkBoard(corkBoard)
        alert('Cambios guardados!')
    }

    function addNote() {
        setCorkBoard(prev => {
            const newNotes: Note[] = [
                ...prev.notes,
                {
                    position: new Vector(0, 0),
                    width: NOTE_MIN_WIDTH,
                    body: ''
                }
            ]

            return { ...prev, notes: newNotes }
        })
    }

    function updateNote(index: number, changes: Partial<Note>) {
        setCorkBoard(prev => {
            const newNotes = [...prev.notes]
            newNotes[index] = { ...prev.notes[index], ...changes }
            return { ...prev, notes: newNotes }
        })
    }

    function deleteNote(index: number) {
        setCorkBoard(prev => {
            const newNotes = [...prev.notes]
            newNotes.splice(index, 1)
            return { ...prev, notes: newNotes }
        })
    }
}

interface ButtonProps {
    onClick?: () => unknown
    children: React.ReactNode
}

function Button(props: ButtonProps) {
    return (
        <button className='px-3 py-2 cursor-pointer rounded-md' onClick={props.onClick}>
            {props.children}
        </button>
    )
}
