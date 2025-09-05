import React, {MouseEventHandler, SyntheticEvent, useCallback, useEffect, useMemo, useState} from "react";
import Canvas from "./Canvas";
import {getCellValue} from "../maze/mazeUtils";

function MazeRenderer({
                               mazeData,
                               hoverCallback,
                             }: {
  mazeData: MazeData;
  hoverCallback: MouseEventHandler;
}) {
  const drawCell = useCallback(function (
    context: CanvasRenderingContext2D,
    offset: [number, number],
    bitmask: number
  ) {
    const cellSize = 30;
    const wallSize = cellSize / 3;
    const w = wallSize;
    const c = cellSize;
    const [x, y] = [offset[0] * c, offset[1] * c];

    // Quick drawing helper fn.
    const blit = (wx: number, wy: number) =>
      context.rect(x + w * wx, y + w * wy, w, w);

    // Corners
    blit(0, 0);
    blit(0, 2);
    blit(2, 0);
    blit(2, 2);

    // Side predicate fn.
    // bit 1 means PATH, 0 means WALL
    // 1010 & 0010 = 0010
    const sideClosed = (side: 0b1000 | 0b0100 | 0b0010 | 0b0001) =>
      (bitmask & side) != 0;

    // Side consts
    const [N, E, S, W]: [0b1000, 0b0100, 0b0010, 0b0001] = [
      0b1000, 0b0100, 0b0010, 0b0001,
    ];

    // Sides
    if (!sideClosed(N)) {
      blit(1, 0);
    }
    if (!sideClosed(E)) {
      blit(2, 1);
    }
    if (!sideClosed(S)) {
      blit(1, 2);
    }
    if (!sideClosed(W)) {
      blit(0, 1);
    }
  }, []);
  const [drawColor, setDrawColor] = useState<string>('#fff');
  const drawMaze = useCallback(function (context: CanvasRenderingContext2D) {
    context.fillStyle = drawColor;
    for (let i = 0; i < mazeData.meta.width * mazeData.meta.height; i++) {
      // 32 byte offset for header info
      // What's the actual byte (not cell) for packed ones?
      // 01 23 45 67 89
      // i = 0, byte = 0
      // i = 9, byte = 4
      // i = 6, byte = 3
      // div by 2, floor!
      const byte = Math.floor(i / 2);
      const drawValue = (value: number) =>
        drawCell(
          context,
          [i % mazeData.meta.width, Math.floor(i / mazeData.meta.height)],
          value
        );
      // Even cell, high nibble
      drawValue(
        getCellValue(
          mazeData,
          i % mazeData.meta.width,
          Math.floor(i / mazeData.meta.height)
        )
      );
    }
    context.fill();
  }, [drawColor, drawCell, mazeData]);


  useEffect(() => {
    const handle = setInterval(() => {
      setDrawColor(oldColor => oldColor === '#fff' ? '#f00' : '#fff')
    }, 1000)
    return () => clearInterval(handle);
  }, [setDrawColor]);

  return (
    <div onMouseMove={hoverCallback}>
      <Canvas
        drawFn={drawMaze}
        height={(mazeData.meta.height + 1) * 30}
        width={(mazeData.meta.width + 1) * 30}
      />
    </div>
  );
}

export default React.memo(MazeRenderer);
