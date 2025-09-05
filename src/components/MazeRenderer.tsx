import React, {MouseEventHandler, useCallback, useEffect, useRef, useState} from "react";
import Canvas from "./Canvas";
import {getCellValue} from "../maze/mazeUtils";

function drawCell(
  context: CanvasRenderingContext2D,
  offsetX: number,
  offsetY: number,
  bitmask: number
) {
  // console.time('drawCell');
  const cellSize = 30;
  const wallSize = cellSize / 3;
  const w = wallSize;
  const c = cellSize;
  const y = offsetY * c;
  const x = offsetX * c;

  // Corners
  context.rect(x, y, w, w);
  context.rect(x, y + w * 2, w, w);
  context.rect(x + w * 2, y, w, w);
  context.rect(x + w * 2, y + w * 2, w, w);


  // Side consts
  const [N, E, S, W]: [0b1000, 0b0100, 0b0010, 0b0001] = [
    0b1000, 0b0100, 0b0010, 0b0001,
  ];

  // Sides
  // bit 1 means PATH, 0 means WALL
  // 1010 & 0010 = 0010
  if (!((bitmask & N) != 0)) {
    context.rect(x + w, y, w, w);
  }
  if (!((bitmask & E) != 0)) {
    context.rect(x + w * 2, y + w, w, w);
  }
  if (!((bitmask & S) != 0)) {
    context.rect(x + w, y + w * 2, w, w);
  }
  if (!((bitmask & W) != 0)) {
    context.rect(x, y + w, w, w);
  }
  // console.timeEnd('drawCell');
}

function bufferedDrawCell(context: CanvasRenderingContext2D, offsetX: number, offsetY: number, bitmask: number, buffer: HTMLCanvasElement) {
  // Calc coordinates
  const scaledOffset = ((bitmask+1) % 16) * 30;
  const rowWidth = (4 * 30)
  const offscreenY = Math.floor(scaledOffset / rowWidth) * 30
  const offscreenX = (scaledOffset % rowWidth)
  context.drawImage(buffer, offscreenX, offscreenY, 30, 30, offsetX*30, offsetY*30, 30, 30)
}

function prepareBuffer(buffer: HTMLCanvasElement, colour: string) {
  buffer.width = 4 * 30;
  buffer.height = 4 * 30;
  const context = buffer.getContext('2d');
  // @ts-ignore trust me bro
  context.fillStyle = colour;
  for (let i = 0; i < 4 * 4; i++) {
    const [x, y] = [i % 4, Math.floor(i / 4)];
    drawCell(
      context as CanvasRenderingContext2D,
      x, y,
      i-1, // 1 though 16 literally
    )
  }
  (context as CanvasRenderingContext2D).fill();
}

function drawMaze(context: CanvasRenderingContext2D, drawColor: string, height: number, width: number, mazeData: MazeData) {
  context.fillStyle = drawColor;


  // @ts-ignore
  const buffer = context.canvas.offscreenCanvas
  // Prepare the offscreen canvas:
  // @ts-ignore
  prepareBuffer(context.canvas.offscreenCanvas, drawColor)

  // @ts-ignore
  // context.drawImage(buffer, 0, 0, 120, 120, 0, 0, 120, 120)
  // Calc coordinates
  for (let i = 0; i < mazeData.meta.width * mazeData.meta.height; i++) {
    // break;
    // if (i % 2 ==0) continue;
    const [x, y] = [i % mazeData.meta.width, Math.floor(i / mazeData.meta.height)];

    // Just draw every cell (buffer like)
    bufferedDrawCell(
      context,
      x, y,
      // Get the value using a helper function:
      getCellValue(mazeData, x, y),
      // @ts-ignore trust me bro
      context.canvas.offscreenCanvas
    );
    // console.count('drawCellCalls')
  }
  context.fill();
}
function MazeRenderer({mazeData, hoverCallback}: {
  mazeData: MazeData;
  hoverCallback: MouseEventHandler;
}) {
  // console.countReset('drawCellCalls')
  // console.time('MazeRenderer');
  const buffer = useRef<HTMLCanvasElement|null>(null);
  const [drawColor, setDrawColor] = useState<string>('#fff');
  const wrappedDrawMaze = useCallback(
    (context: CanvasRenderingContext2D) => drawMaze(context, drawColor, mazeData.meta.height, mazeData.meta.width, mazeData),
    [drawColor, drawCell, mazeData.meta.height, mazeData.meta.width, mazeData.data, buffer.current]
  );

  // useEffect(() => {
  //   const handle = setInterval(() => {
  //     setDrawColor(oldColor => oldColor === '#fff' ? '#f00' : '#fff')
  //   }, 1000)
  //   return () => clearInterval(handle);
  // }, [setDrawColor]);

  // console.timeEnd('MazeRenderer');
  return (
    <div onMouseMove={hoverCallback}>
      {/*<p>not implemented</p>*/}
      <Canvas
        drawFn={wrappedDrawMaze}
        height={(mazeData.meta.height + 1) * 30}
        width={(mazeData.meta.width + 1) * 30}
      />
    </div>
  );
}

export default React.memo(MazeRenderer);
