import { CustomMessage } from "./ChatInterface";
import { DialogButton } from "./DialogButton/DialogButton";

export const CustomAssistantMessage = (msg: CustomMessage) => {
  switch (msg.content.component) {
    case "button":
      return (
        <DialogButton buttonText={msg.content.text} data={msg.content.data} destination={msg.content.iso.destination} />
      );
      default: "this should never happen"
  }
};
