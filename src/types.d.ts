type MazeData = {
	meta: {
		width: number;
		height: number;
		format: "raw" | "packed";
	};
	data: Uint8Array;
};
