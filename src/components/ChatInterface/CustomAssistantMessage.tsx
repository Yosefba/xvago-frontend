import { CustomMessage } from "../../api/chatApi";
import { DialogButton } from "../DialogButton/DialogButton";

export const CustomAssistantMessage = (msg: any) => {
  switch ((msg.content as any).component) {
    case "button":
      return (
        <DialogButton buttonText={msg.content.text} data={msg.content.data} destination={msg.content.iso.destination} />
      );
      default: "this should never happen"
  }
};
