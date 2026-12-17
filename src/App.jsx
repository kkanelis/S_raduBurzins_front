import React from "react";
import ClosedPage from "./components/ClosedPage/ClosedPage";
import "./index.css";

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (!this.state.hasError) return this.props.children;

    return <ClosedPage />;
  }
}

function App() {
  return (
    <ErrorBoundary>
      <ClosedPage />
    </ErrorBoundary>
  );
}

export default App;
