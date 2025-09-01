import { Message } from "../../types/chat";
import { DialogButton } from "../DialogButton/DialogButton";

export const CustomAssistantMessage = (msg: Message) => {
  if (!msg.customContent) return null;
  switch (msg.customContent.metadata.component) {
    case "dialogButton":
      return (
        <DialogButton buttonText={msg.customContent?.metadata.text} data={msg.customContent.data} destination={msg.customContent.metadata.destination} />
      );
      default: "this should never happen"
  }
};
