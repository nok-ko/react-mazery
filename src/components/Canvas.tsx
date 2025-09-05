import React, {
  useRef,
  useEffect,
  ComponentPropsWithoutRef,
  ElementType, MutableRefObject,
} from "react";

const Canvas = ({
  drawFn,
  ...props
}: {
  drawFn: (ctx: CanvasRenderingContext2D) => void;
} & ComponentPropsWithoutRef<any>) => {
  const canvasRef = useRef<HTMLCanvasElement & {offscreenCanvas: HTMLCanvasElement}>(null);
  const buffer = useRef<HTMLCanvasElement>(null);


  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas === null) return;
    (buffer as MutableRefObject<HTMLCanvasElement>).current = document.createElement('canvas');
    if (buffer.current) canvas.offscreenCanvas = buffer.current;
    const context = canvas.getContext("2d");
		if (context) {
			console.time('redraw');
			drawFn(context);
      console.timeEnd('redraw');
		}
    return () => canvasRef.current.getContext('2d')?.clearRect(0, 0, props.width, props.height)
  });

  return <canvas ref={canvasRef} {...props} />;
};

export default React.memo(Canvas);
