import { useEffect, useRef } from 'react';
import { MessageBlock } from './MessageBlock.tsx';
import { ThinkingIndicator } from './ThinkingIndicator.tsx';
import type { MessageBlock as MessageBlockType, EventStreamStatus } from '@/core/types.ts';
import type { RendererRegistry } from '@/core/registry.ts';
import { Layers } from 'lucide-react';

interface ConversationViewProps {
  blocks: MessageBlockType[];
  registry: RendererRegistry;
  status?: EventStreamStatus;
}

export function ConversationView({ blocks, registry, status }: ConversationViewProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  // Show thinking indicator when waiting for agent response:
  // status is connecting/connected AND no agent block is currently streaming
  const isWaitingForAgent =
    (status === 'connecting' || status === 'connected') &&
    blocks.length > 0 &&
    !blocks.some((b) => b.authorType === 'agent' && b.isStreaming);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [blocks, isWaitingForAgent]);

  if (blocks.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center space-y-3 px-6">
          <div className="w-12 h-12 rounded-2xl bg-[var(--color-accent-muted)] flex items-center justify-center mx-auto">
            <Layers size={22} className="text-[var(--color-accent)]" />
          </div>
          <div>
            <p className="text-[var(--text-sm)] font-medium text-[var(--color-text)]">
              No messages yet
            </p>
            <p className="text-[var(--text-xs)] text-[var(--color-text-muted)] mt-1">
              Start a conversation or run the demo to see the UI in action.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="max-w-[720px] mx-auto py-4 space-y-1">
        {blocks.map((block) => (
          <MessageBlock key={block.id} block={block} registry={registry} />
        ))}
        {isWaitingForAgent && <ThinkingIndicator />}
      </div>
      <div ref={bottomRef} className="h-4" />
    </div>
  );
}
