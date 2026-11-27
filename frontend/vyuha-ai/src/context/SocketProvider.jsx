import { useEffect } from "react";

import SocketContext from "./socketContext";
import socket from "../services/socketService";

function SocketProvider({ children }) {
  useEffect(() => {
    socket.connect();

    socket.on("connect", () => {
      console.log(
        "🟢 Socket Connected:",
        socket.id
      );
    });

    socket.on("disconnect", () => {
      console.log(
        "🔴 Socket Disconnected"
      );
    });

    return () => {
      socket.off("connect");
      socket.off("disconnect");
      socket.disconnect();
    };
  }, []);

  return (
    <SocketContext.Provider value={socket}>
      {children}
    </SocketContext.Provider>
  );
}

export default SocketProvider;