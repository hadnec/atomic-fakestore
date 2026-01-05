import React from 'react';
import { Link } from 'react-router-dom';
import { Text } from '../../components/atoms/Text';
import { Button } from '../../components/atoms/Button';

export const NotFound: React.FC = () => {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 dark:bg-[#0d0d0d] px-4 text-center pt-20">
      <Text variant="h1" className="text-9xl font-black text-gray-200 dark:text-white/5 mb-4">404</Text>
      <Text variant="h2" className="mb-4">Page not found</Text>
      <Text variant="body" className="text-gray-500 mb-8 max-w-md">
        The page you are looking for might have been removed, had its name changed, or is temporarily unavailable.
      </Text>
      <Link to="/">
        <Button variant="primary">Back to Home</Button>
      </Link>
    </div>
  );
};