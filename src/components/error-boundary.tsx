"use client";
import { Component, type ReactNode } from "react";
export class ErrorBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (
      <section className="container section">
        <h1>Something didn’t load.</h1>
        <p>Please reload the page. No request has been submitted.</p>
        <button className="button" onClick={() => window.location.reload()}>
          Reload page
        </button>
      </section>
    ) : (
      this.props.children
    );
  }
}
