import React, { useState } from 'react';

interface ApiKeyCardProps {
  apiKey: string;
}

export const ApiKeyCard: React.FC<ApiKeyCardProps> = ({ apiKey }) => {
  const [copied, setCopied] = useState(false);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(apiKey);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="card key-card">
      <div className="card-header">
        <h3>Your API Key</h3>
        <button className="copy-btn" onClick={copyToClipboard}>
          {copied ? 'Copied!' : 'Copy'}
        </button>
      </div>
      <code>{apiKey}</code>
      <div className="usage-example">
        <p>Example Request:</p>
        <pre>
          curl -H "x-api-key: {apiKey}" http://localhost:3001/api/resource
        </pre>
      </div>
    </div>
  );
};
