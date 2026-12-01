import { Component } from 'react';

/** Renders `fallback` if a child throws (e.g. WebGL context or texture load failure). */
export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error) {
    // Surface in dev tools without breaking the page.
    console.error('[ErrorBoundary]', error);
  }

  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}
