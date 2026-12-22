import { Constants, ViolationTypes } from 'librechat-data-provider';
import type { ServerRequest } from '~/types';

type Conversation = NonNullable<ServerRequest['resolvedConversation']>;

export async function resolveDeniedChatConversation(
  req: Pick<ServerRequest, 'body' | 'user' | 'resolvedConversation'>,
  find: (id: string, fields: string) => Promise<Conversation | null>,
  persist: boolean,
): Promise<Conversation | null> {
  const user = req.user?.id;
  const { conversationId, parentMessageId } = req.body;
  if (
    !persist ||
    !user ||
    typeof conversationId !== 'string' ||
    !conversationId ||
    conversationId === Constants.NEW_CONVO ||
    typeof parentMessageId !== 'string' ||
    !parentMessageId ||
    parentMessageId === Constants.NO_PARENT
  ) {
    return null;
  }

  const conversation =
    req.resolvedConversation === undefined
      ? await find(conversationId, 'conversationId user isTemporary expiredAt')
      : req.resolvedConversation;
  if (conversation?.conversationId !== conversationId || conversation.user !== user) {
    return null;
  }

  // The user-message and error-message saves must use the same retention data.
  req.resolvedConversation = conversation;
  return conversation;
}

const RESUME_PATH = '/api/agents/chat/resume';

/**
 * The status a denied HITL resume request answers with, or null when the request
 * is not a resume and keeps the event-stream denial.
 */
export function getResumeDenialStatus(
  req: Pick<ServerRequest, 'method' | 'originalUrl'>,
  errorMessage: unknown,
): 403 | 429 | null {
  if (req.method !== 'POST') {
    return null;
  }
  const pathname = req.originalUrl?.split('?')[0]?.replace(/\/+$/, '');
  if (pathname !== RESUME_PATH) {
    return null;
  }
  const type =
    errorMessage != null && typeof errorMessage === 'object' && 'type' in errorMessage
      ? errorMessage.type
      : undefined;
  return type === ViolationTypes.MESSAGE_LIMIT ? 429 : 403;
}
