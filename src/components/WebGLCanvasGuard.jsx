import { Component } from "react";

export class WebGLCanvasGuard extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error) {
    if (import.meta.env.DEV) {
      console.warn("WebGL scene error:", error);
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        this.props.fallback ?? (
          <div className="w-full h-full flex-center text-white-50 text-xs px-3 text-center">
            3D view temporarily unavailable
          </div>
        )
      );
    }

    return this.props.children;
  }
}

export default WebGLCanvasGuard;
