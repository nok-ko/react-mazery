export function getCellValue(mazeData: MazeData | null, x: number, y: number) {
    if (mazeData === null) return 0;
    const offset = y * mazeData.meta.width + x;
    const dataStart = 33 // first data byte
    if (mazeData.meta.format === "packed") {
        const byte = Math.floor(offset / 2);
        // Even cell, get the high nibble
        if (offset % 2 == 0) {
            return mazeData.data[dataStart + byte] >> 4;
        } else {
            // Odd cell, no conversion required
            return 0b00001111 & mazeData.data[dataStart + byte];
        }
    } else {
        // No conversion in the raw format
        return mazeData.data[dataStart + offset];
    }
}
