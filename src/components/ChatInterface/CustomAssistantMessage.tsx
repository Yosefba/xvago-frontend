import { Message } from '../../types/chat';
import { DialogButton } from '../DialogButton/DialogButton';

export const CustomAssistantMessage = (msg: Message) => {
  if (!msg.content.component) return null;
  console.log('CustomAssistantMessage', msg);
  switch (msg.content.component) {
    case 'dialogButton':
      return <DialogButton id={msg.id} data={msg.content} metadata={msg.content} />;
    default:
      'this should never happen';
  }
};
