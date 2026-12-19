'use client'

import { ChatConfirmModal } from '@/components/chat/chat-confirm-modal'
import { useChatUi } from '@/components/chat/chat-context'

/** Confirm modal for pages that use ChatUiProvider outside MessagesShell. */
export function ChatConfirmModalHost() {
  const {
    confirmOpen,
    confirmKind,
    confirmGroupName,
    confirmPending,
    closeChatConfirm,
    runChatConfirm,
  } = useChatUi()
  return (
    <ChatConfirmModal
      open={confirmOpen}
      kind={confirmKind}
      groupName={confirmGroupName}
      pending={confirmPending}
      onOpenChange={(open) => {
        if (!open) closeChatConfirm()
      }}
      onConfirm={() => void runChatConfirm()}
    />
  )
}