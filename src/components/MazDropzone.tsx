import {useCallback} from "react";
import {useDropzone} from "react-dropzone";

function getData(rawMaze: Uint8Array): MazeData {
  // Width and height ints are offset 24 bytes.
  const dimensionsView = new Uint32Array(rawMaze.buffer, 24, 2);
  const width = dimensionsView[0];
  const height = dimensionsView[1];
  const data: MazeData = {
    meta: {
      width,
      height,
      format: "packed",
    },
    data: rawMaze,
  };
  console.dir(data);
  return data;
}

export function MazDropzone({onProcessComplete}: {
    onProcessComplete: (mazeData: MazeData) => unknown;
}) {
	const onDrop = useCallback((acceptedFiles: File[]) => {

		for (const file of acceptedFiles) {
			console.log(file.name);
			const reader = new FileReader();
			reader.onload = () => {
				const buffer = reader.result;
				if (!(buffer instanceof ArrayBuffer)) return;
				const view = new Uint8Array(buffer);
				// Check if the header data is OK
				// Header from .MAZ v1 spec
				const header = [0xe4, 0xe5, 0x6d, 0x61, 0x7a, 0x65, 0x3c, 0x33];
				let fileOK = true;
				for (let i = 0; i < header.length; i++) {
					if (header[i] !== view[i]) {
						console.log(`header mismatch at byte ${i}!`);
						fileOK = false;
					}
				}
				if (fileOK) {
					console.log("file OK");
					onProcessComplete(getData(view));
				} else {
					console.log("error in file");
				}
			};
			reader.readAsArrayBuffer(file);
		}
	}, []);
	const {getRootProps, getInputProps, isDragActive} = useDropzone({onDrop});

	return (
		<section>
			<div {...getRootProps()}>
				<input {...getInputProps()} />
				<div>{isDragActive ? "Drop to upload!" : "Drag a file here…"}</div>
			</div>
		</section>
	);
}
