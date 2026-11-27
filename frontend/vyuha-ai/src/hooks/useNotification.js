import { useContext } from "react";

import NotificationContext from "../context/notificationContext";

export function useNotification() {
  return useContext(
    NotificationContext
  );
}