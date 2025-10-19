import { Message } from "../../types/chat";
import { DialogButton } from "../DialogButton/DialogButton";

export const CustomAssistantMessage = (msg: Message) => {
  if (!msg.customContent) return null;
  switch (msg.customContent.metadata.component) {
    case "dialogButton":
      return (
        <DialogButton id={msg.id} data={msg.customContent.data} metadata={msg.customContent.metadata} />
      );
      default: "this should never happen"
  }
};
