import { Header } from './Header';
import { ServerConfig } from './ServerConfig';
import { ToolsSidebar } from './ToolsSidebar';
import { ChatArea } from './ChatArea';
import { useMCPClient } from '@/hooks/useMCPClient';

export function MCPClientApp() {
  const {
    server,
    messages,
    isLoading,
    connect,
    disconnect,
    sendMessage
  } = useMCPClient();

  return (
    <div className="h-screen flex flex-col bg-background overflow-hidden">
      {/* Header */}
      <Header server={server} />
      
      {/* Server Configuration */}
      <ServerConfig
        server={server}
        onConnect={connect}
        onDisconnect={disconnect}
      />

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Tools Sidebar */}
        <ToolsSidebar
          tools={server.tools}
          isConnected={server.status === 'connected'}
        />

        {/* Chat Area */}
        <ChatArea
          messages={messages}
          isLoading={isLoading}
          isConnected={server.status === 'connected'}
          onSendMessage={sendMessage}
        />
      </div>
    </div>
  );
}
