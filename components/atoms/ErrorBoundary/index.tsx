import React, { Component, ErrorInfo, ReactNode } from 'react';
import { Button } from '../Button';
import { Text } from '../Text';

interface Props {
  children?: ReactNode;
}

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false
  };

  public static getDerivedStateFromError(_: Error): State {
    return { hasError: true };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Uncaught error:", error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 dark:bg-[#0d0d0d] text-center p-4">
          <Text variant="h1" className="mb-4">Oops, something went wrong.</Text>
          <Text className="mb-8 text-gray-500">We're sorry, but an unexpected error has occurred.</Text>
          <Button onClick={() => window.location.reload()}>
            Reload Page
          </Button>
        </div>
      );
    }

    return this.props.children;
  }
}