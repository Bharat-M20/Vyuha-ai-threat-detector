import { useContext } from "react";

import SocketContext from "../context/socketContext";

export function useSocket() {
  return useContext(SocketContext);
}