export const attachWebGLContextHandlers = (gl, onLost, onRestored) => {
  const canvas = gl?.domElement;
  if (!canvas) return () => {};

  const handleContextLost = (event) => {
    event.preventDefault();
    if (typeof onLost === "function") onLost(event);
  };

  const handleContextRestored = (event) => {
    if (typeof onRestored === "function") onRestored(event);
  };

  canvas.addEventListener("webglcontextlost", handleContextLost, false);
  canvas.addEventListener("webglcontextrestored", handleContextRestored, false);

  return () => {
    canvas.removeEventListener("webglcontextlost", handleContextLost, false);
    canvas.removeEventListener(
      "webglcontextrestored",
      handleContextRestored,
      false
    );
  };
};
