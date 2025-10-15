import { Vector } from "./Vector";

export class Note {
    constructor(
        public readonly body: string,
        public readonly width: number,
        public readonly position: Vector
    ) { }
}
