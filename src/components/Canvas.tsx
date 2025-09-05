import React, {
  useRef,
  useEffect,
  ComponentPropsWithoutRef,
  ElementType,
} from "react";

const Canvas = ({
  drawFn,
  ...props
}: {
  drawFn: (ctx: CanvasRenderingContext2D) => void;
} & ComponentPropsWithoutRef<any>) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas === null) return;
    const context = canvas.getContext("2d");
		if (context) {
			console.time('redraw');
			drawFn(context);
      console.timeEnd('redraw');
		}
  });

  return <canvas ref={canvasRef} {...props} />;
};

export default React.memo(Canvas);
