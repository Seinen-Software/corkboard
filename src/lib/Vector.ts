'use client';
export class Vector {
    constructor(
        public readonly x: number,
        public readonly y: number
    ) { }

    minus(other: Vector) {
        return new Vector(this.x - other.x, this.y - other.y);
    }

    plus(other: Vector) {
        return new Vector(this.x + other.x, this.y + other.y);
    }
}
