import React, {useCallback, useEffect, useReducer, useState} from "react";
import { create } from 'zustand'
import { devtools } from "zustand/middleware";

import "./App.css";

import {MazDropzone} from "./components/MazDropzone";
import MazeRenderer from "./components/MazeRenderer";
import {getCellValue} from "./maze/mazeUtils";

type AppStore = {
  mazeData: MazeData | null,
  upload: (date: MazeData) => void
}

const useStore = create<AppStore>()(
  devtools(
    (set) => ({
      mazeData: null,
      upload: (data: MazeData) => set(
        (_state) => ({mazeData: data}), undefined, 'main/upload'
      ),
    }), {name: 'mazery-zustand', store: 'mazery-main'}
  )
);


export default function App() {
  const mazeData = useStore(store => store.mazeData);
  const upload = useStore(store => store.upload);

  const [cellMousePos, setCellMousePos] = useState<[number, number]>([0, 0]);

  function formatData(mazeData: MazeData, position: [number, number]): string {
    const out = ["_", "_", "_", "_"];
    const cell = getCellValue(mazeData, position[0], position[1]);
    if ((cell & 0b1000) != 0) {
      out[0] = "N";
    }
    if ((cell & 0b0100) != 0) {
      out[1] = "E";
    }
    if ((cell & 0b0010) != 0) {
      out[2] = "S";
    }
    if ((cell & 0b0001) != 0) {
      out[3] = "W";
    }
    return out.join("") + `(int) ${cell}`;
  }

  /**
   * Update the text on top of the screen to show the hovered cell’s values
   */
  const reportCell = useCallback((event: React.MouseEvent) => {
    if (mazeData === null) return;

    const {offsetX, offsetY} = event.nativeEvent;
    const newCellPos: [number, number] = [Math.floor(offsetX / 30), Math.floor(offsetY / 30)];
    setCellMousePos(newCellPos);

  }, [mazeData]);


  // //#region Sprite Helper image override
  // useEffect( () => {
  //   // HACK: get a nice picture for the sprite drawing
  //   upload({
  //     meta: {format: "raw", width: 4, height: 4},
  //     data: Uint8Array.from( new Array(32).fill(0b000).concat([
  //         0b0000, 0b0001, 0b0010, 0b0011,
  //         0b0100, 0b0101, 0b0110, 0b0111,
  //         0b1000, 0b1001, 0b1010, 0b1011,
  //         0b1100, 0b1101, 0b1110, 0b1111,
  //         // 0,  1,  2,  3,
  //         // 4,  5,  6,  7,
  //         // 8,  9,  10, 11,
  //         // 12, 13, 14, 15
  //     ])
  //     )
  //   })
  // }, [])
  // //#endregion

  return (
    <div className="App">
      <span>
          {cellMousePos && mazeData &&
            (JSON.stringify(cellMousePos) + " " + formatData(mazeData, cellMousePos))
          }
      </span>
      <div>
        {mazeData === null ? (
          <>
            <h2>Upload a .MAZ file</h2>
            <MazDropzone
              onProcessComplete={
                (data: MazeData) => {
                  upload(data);
                }
              }
            />
          </>
        ) : (
          <MazeRenderer mazeData={mazeData} hoverCallback={reportCell}/>
        )}
      </div>
    </div>
  );
}
